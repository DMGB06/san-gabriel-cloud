const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { createPatient, accountFields } = require('./patients');
const { handle, httpError } = require('../utils/http');

function session(user) {
  const { id, name, email, role } = user;
  const token = jwt.sign({ id }, process.env.JWT_SECRET, {
    algorithm: 'HS256', issuer: 'san-gabriel', expiresIn: '2h'
  });
  return { id, name, email, role, token };
}

const register = handle(async (req, res) => {
  if (req.body.role != null && req.body.role !== 'patient') {
    throw httpError(403, 'El registro público solo admite pacientes');
  }
  const user = await createPatient(req.body);
  res.status(201).json({ success: true, data: session(user) });
});

const login = handle(async (req, res) => {
  const { email, password } = accountFields(req.body, false);
  const [[user]] = await pool.execute(
    'SELECT id, name, email, role, password FROM users WHERE email = ?', [email]
  );
  const timingHash = '$2b$12$QyeB7I2i5UwSr0cZfmEO1uqxI8PIpNEMd1AB4xWg.OsFs0gVxABUi';
  const matches = await bcrypt.compare(password, user?.password || timingHash);
  if (!user || !matches) throw httpError(401, 'Credenciales inválidas');
  res.json({ success: true, data: session(user) });
});

const getMe = (req, res) => res.json({ success: true, data: req.user });

module.exports = { register, login, getMe };
