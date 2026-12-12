const { pool, transaction } = require('../config/db');
const { handle, httpError, id, text } = require('../utils/http');

const selectRecords = `
  SELECT mr.*,pu.name AS patient_name,du.name AS doctor_name,d.department,d.specialization
  FROM medical_records mr JOIN patients p ON p.id=mr.patient_id
  JOIN users pu ON pu.id=p.user_id JOIN doctors d ON d.id=mr.doctor_id
  JOIN users du ON du.id=d.user_id`;
const scope = (role) => role === 'patient' ? 'p.user_id=?' : 'd.user_id=?';

function recordFields(body) {
  return [text(body.diagnosis,4000,true), text(body.prescription,4000),
    text(body.treatment,4000), text(body.notes,4000)];
}

const createMedicalRecord = handle(async (req, res) => {
  const appointmentId = id(req.body.appointment_id);
  const fields = recordFields(req.body);
  const recordId = await transaction(async (db) => {
    const [[row]] = await db.execute(
      `SELECT a.patient_id,a.doctor_id,a.status FROM appointments a JOIN doctors d ON d.id=a.doctor_id
       WHERE a.id=? AND d.user_id=? FOR UPDATE`, [appointmentId, req.user.id]
    );
    if (!row || (req.body.patient_id && id(req.body.patient_id) !== row.patient_id)) {
      throw httpError(404, 'Cita no encontrada');
    }
    if (['completed','cancelled'].includes(row.status)) {
      throw httpError(409, 'La cita ya está cerrada');
    }
    const [result] = await db.execute(
      `INSERT INTO medical_records
       (patient_id,doctor_id,appointment_id,diagnosis,prescription,treatment,notes,record_date)
       VALUES (?,?,?,?,?,?,?, DATE(UTC_TIMESTAMP() - INTERVAL 5 HOUR))`,
      [row.patient_id,row.doctor_id,appointmentId,...fields]
    );
    await db.execute("UPDATE appointments SET status='completed' WHERE id=?", [appointmentId]);
    return result.insertId;
  });
  res.status(201).json({ success: true, data: { id: recordId } });
});

const getMedicalRecords = handle(async (req, res) => {
  const patient = req.query.patient_id == null ? null : id(req.query.patient_id);
  const [rows] = await pool.execute(
    `${selectRecords} WHERE ${scope(req.user.role)} AND (? IS NULL OR mr.patient_id=?)
     ORDER BY mr.record_date DESC,mr.id DESC LIMIT 200`, [req.user.id, patient, patient]
  );
  res.json({ success: true, count: rows.length, data: rows });
});

async function findRecord(recordId, user) {
  const [[record]] = await pool.execute(
    `${selectRecords} WHERE mr.id=? AND ${scope(user.role)}`, [recordId, user.id]
  );
  if (!record) throw httpError(404, 'Atención no encontrada');
  return record;
}

const getMedicalRecord = handle(async (req, res) => {
  res.json({ success: true, data: await findRecord(id(req.params.id), req.user) });
});

const updateMedicalRecord = handle(async (req, res) => {
  const [result] = await pool.execute(
    `UPDATE medical_records mr JOIN doctors d ON d.id=mr.doctor_id
     SET mr.diagnosis=?,mr.prescription=?,mr.treatment=?,mr.notes=? WHERE mr.id=? AND d.user_id=?`,
    [...recordFields(req.body), id(req.params.id), req.user.id]
  );
  if (!result.affectedRows) throw httpError(404, 'Atención no encontrada');
  res.json({ success: true });
});

module.exports = { createMedicalRecord, getMedicalRecords, getMedicalRecord, updateMedicalRecord, findRecord };
