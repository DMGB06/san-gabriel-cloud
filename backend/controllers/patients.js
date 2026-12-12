const bcrypt = require('bcryptjs');
const { pool, transaction } = require('../config/db');
const { handle, httpError, id, text } = require('../utils/http');

function accountFields(body, creating = true) {
  const email = text(body.email, 100, true).toLowerCase();
  const password = body.password;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' ||
      !password.length || Buffer.byteLength(password) > 72 || (creating && password.length < 12)) {
    throw httpError(400, 'Correo o contraseña inválidos. Usa al menos 12 caracteres para una cuenta nueva.');
  }
  return { name: creating ? text(body.name, 100, true) : null, email, password };
}

function dniValue(value) {
  if (typeof value !== 'string' || !/^\d{8}$/.test(value)) {
    throw httpError(400, 'El DNI debe tener ocho dígitos');
  }
  return value;
}

async function createPatient(body) {
  const { name, email, password } = accountFields(body);
  const dni = dniValue(body.dni);
  const contact = text(body.contact, 15);
  const hash = await bcrypt.hash(password, 12);
  return transaction(async (db) => {
    const [user] = await db.execute(
      "INSERT INTO users (name,email,password,role) VALUES (?,?,?,'patient')", [name, email, hash]
    );
    const [patient] = await db.execute(
      'INSERT INTO patients (user_id,dni,contact) VALUES (?,?,?)', [user.insertId, dni, contact]
    );
    return { id: user.insertId, patient_id: patient.insertId, name, email, role: 'patient' };
  });
}

const listPatients = handle(async (req, res) => {
  const search = text(req.query.q, 100) || '';
  const [rows] = await pool.execute(
    `SELECT p.id,p.dni,p.contact,u.name,u.email FROM patients p JOIN users u ON u.id=p.user_id
     WHERE p.dni=? OR LOCATE(?,u.name)>0 OR ?='' ORDER BY u.name,u.id LIMIT 100`,
    [search, search, search]
  );
  res.json({ success: true, data: rows });
});

const addPatient = handle(async (req, res) => {
  res.status(201).json({ success: true, data: await createPatient(req.body) });
});

const updatePatient = handle(async (req, res) => {
  const name = text(req.body.name, 100, true);
  const contact = text(req.body.contact, 15);
  const patientId = id(req.params.id);
  const [result] = await pool.execute(
    'UPDATE patients p JOIN users u ON u.id=p.user_id SET p.contact=?,u.name=? WHERE p.id=?',
    [contact, name, patientId]
  );
  if (!result.affectedRows) throw httpError(404, 'Paciente no encontrado');
  res.json({ success: true });
});

module.exports = { accountFields, createPatient, listPatients, addPatient, updatePatient };
