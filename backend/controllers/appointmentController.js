const { pool, transaction } = require('../config/db');
const { handle, httpError, id, text } = require('../utils/http');

const selectAppointments = `
  SELECT a.*,p.user_id AS patient_user_id,d.user_id AS doctor_user_id,
    pu.name AS patient_name,du.name AS doctor_name,d.department,d.specialization
  FROM appointments a
  JOIN patients p ON p.id=a.patient_id JOIN users pu ON pu.id=p.user_id
  JOIN doctors d ON d.id=a.doctor_id JOIN users du ON du.id=d.user_id`;

const access = {
  patient: 'p.user_id=?',
  doctor: 'd.user_id=?',
  admin: '1=1'
};

function appointmentScope(user) {
  return [access[user.role], user.role === 'admin' ? [] : [user.id]];
}

function schedule(date, time) {
  const now = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Lima', dateStyle: 'short', timeStyle: 'short'
  }).format(new Date());
  const parsed = new Date(date + 'T00:00:00Z');
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0,10) !== date ||
      typeof time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::00)?$/.test(time) ||
      `${date} ${time.slice(0,5)}` <= now) {
    throw httpError(400, 'Selecciona una fecha y hora futuras de Lima');
  }
  return [date, time.slice(0,5)];
}

const createAppointment = handle(async (req, res) => {
  const [date, time] = schedule(req.body.appointment_date, req.body.appointment_time);
  const doctor = id(req.body.doctor_id);
  const reason = text(req.body.reason, 1000, true);
  const association = req.user.role === 'admin' ? 'id' : 'user_id';
  const [[patient]] = await pool.execute(
    `SELECT id FROM patients WHERE ${association}=?`,
    [req.user.role === 'admin' ? id(req.body.patient_id) : req.user.id]
  );
  if (!patient) throw httpError(404, 'Paciente no encontrado');
  const [[provider]] = await pool.execute('SELECT id FROM doctors WHERE id=?', [doctor]);
  if (!provider) throw httpError(404, 'Médico no encontrado');
  const [result] = await pool.execute(
    `INSERT INTO appointments (patient_id,doctor_id,appointment_date,appointment_time,reason)
     VALUES (?,?,?,?,?)`, [patient.id, doctor, date, time, reason]
  );
  res.status(201).json({ success: true, data: { id: result.insertId, status: 'pending' } });
});

const getAppointments = handle(async (req, res) => {
  const [scope, params] = appointmentScope(req.user);
  const [rows] = await pool.execute(
    `${selectAppointments} WHERE ${scope}
     ORDER BY a.appointment_date DESC,a.appointment_time DESC,a.id DESC LIMIT 200`, params
  );
  res.json({ success: true, count: rows.length, data: rows });
});

const getAppointment = handle(async (req, res) => {
  const [scope, params] = appointmentScope(req.user);
  const [[row]] = await pool.execute(
    `${selectAppointments} WHERE a.id=? AND ${scope}`, [id(req.params.id), ...params]
  );
  if (!row) throw httpError(404, 'Cita no encontrada');
  res.json({ success: true, data: row });
});

const updateAppointment = handle(async (req, res) => {
  const [scope, params] = appointmentScope(req.user);
  const appointmentId = id(req.params.id);
  const { status, appointment_date: date, appointment_time: time } = req.body;
  if (!['pending','confirmed','cancelled'].includes(status)) {
    throw httpError(400, 'Estado de cita inválido');
  }
  if (req.user.role === 'patient' && (status !== 'cancelled' || date != null || time != null)) {
    throw httpError(403, 'El paciente puede cancelar sus citas');
  }
  const rescheduled = date != null || time != null ? schedule(date, time) : null;
  const notes = req.user.role === 'patient' ? null : text(req.body.notes, 1000);
  await transaction(async (db) => {
    const [[row]] = await db.execute(
      `${selectAppointments} WHERE a.id=? AND ${scope} FOR UPDATE`, [appointmentId, ...params]
    );
    if (!row) throw httpError(404, 'Cita no encontrada');
    if (['cancelled','completed'].includes(row.status)) {
      throw httpError(409, 'La cita ya está cerrada');
    }
    await db.execute(
      `UPDATE appointments SET status=?,notes=COALESCE(?,notes),
       appointment_date=COALESCE(?,appointment_date),appointment_time=COALESCE(?,appointment_time)
       WHERE id=?`, [status, notes, rescheduled?.[0] || null, rescheduled?.[1] || null, appointmentId]
    );
  });
  res.json({ success: true });
});

module.exports = { createAppointment, getAppointments, getAppointment, updateAppointment };
