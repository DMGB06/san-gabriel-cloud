const { pool, transaction } = require('../config/db');
const bcrypt = require('bcryptjs');
const { accountFields } = require('./patients');
const { handle, httpError, text, id } = require('../utils/http');

const getSpecialties = handle(async (req, res) => {
  const [data] = await pool.execute('SELECT name,department FROM specialties ORDER BY name');
  res.json({ success: true, data });
});

const createSpecialty = handle(async (req, res) => {
  const name = text(req.body.name,100,true);
  const department = text(req.body.department,100,true);
  await pool.execute('INSERT INTO specialties (name,department) VALUES (?,?)', [name,department]);
  res.status(201).json({ success: true, data: { name, department } });
});

const createDoctor = handle(async (req, res) => {
  const { name,email,password } = accountFields(req.body);
  const specialty = text(req.body.specialization,100,true);
  const qualification = text(req.body.qualification,255);
  const hash = await bcrypt.hash(password,12);
  const doctorId = await transaction(async (db) => {
    const [[catalog]] = await db.execute(
      'SELECT name,department FROM specialties WHERE name=?', [specialty]
    );
    if (!catalog) throw httpError(400, 'Selecciona una especialidad registrada');
    const [user] = await db.execute(
      "INSERT INTO users (name,email,password,role) VALUES (?,?,?,'doctor')", [name,email,hash]
    );
    const [doctor] = await db.execute(
      'INSERT INTO doctors (user_id,department,specialization,qualification) VALUES (?,?,?,?)',
      [user.insertId,catalog.department,catalog.name,qualification]
    );
    return doctor.insertId;
  });
  res.status(201).json({ success: true, data: { id: doctorId } });
});

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Public
const getDoctors = async (req, res) => {
  try {
    const { department, specialization } = req.query;

    let query = `
      SELECT 
        d.id,d.department,d.specialization,d.qualification,d.availability,
        u.name
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      WHERE 1=1
    `;

    let params = [];

    if (department) {
      query += ' AND d.department = ?';
      params.push(department);
    }

    if (specialization) {
      query += ' AND d.specialization = ?';
      params.push(specialization);
    }

    query += ' ORDER BY u.name LIMIT 100';

    const [doctors] = await pool.query(query, params);

    res.json({
      success: true,
      count: doctors.length,
      data: doctors
    });
  } catch (error) {
    console.error('Catálogo de médicos:', error.code || error.name);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single doctor
// @route   GET /api/doctors/:id
// @access  Public
const getDoctor = async (req, res) => {
  try {
    const doctorId = req.params.id;

    const [doctors] = await pool.query(
      `SELECT 
        d.id,d.department,d.specialization,d.qualification,d.availability,
        u.name
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      WHERE d.id = ?`,
      [doctorId]
    );

    if (doctors.length === 0) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({
      success: true,
      data: doctors[0]
    });
  } catch (error) {
    console.error('Consulta de médico:', error.code || error.name);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/:id
// @access  Private (Admin/Doctor)
const updateDoctor = handle(async (req, res) => {
  const specialization = text(req.body.specialization,100,true);
  const qualification = text(req.body.qualification,255);
  const [result] = await pool.execute(
    `UPDATE doctors d JOIN specialties s ON s.name=?
     SET d.department=s.department,d.specialization=s.name,d.qualification=? WHERE d.id=?`,
    [specialization,qualification,id(req.params.id)]
  );
  if (!result.affectedRows) throw httpError(404, 'Médico o especialidad no encontrados');
  res.json({ success: true });
});

// @desc    Delete doctor
// @route   DELETE /api/doctors/:id
// @access  Private (Admin)
// @desc    Get departments
// @route   GET /api/doctors/departments/list
// @access  Public
const getDepartments = async (req, res) => {
  try {
    const [departments] = await pool.query(
      'SELECT DISTINCT department FROM doctors ORDER BY department'
    );

    res.json({
      success: true,
      data: departments.map(d => d.department)
    });
  } catch (error) {
    console.error('Consulta de áreas:', error.code || error.name);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createDoctor,
  createSpecialty,
  getSpecialties,
  getDoctors,
  getDoctor,
  updateDoctor,
  getDepartments
};
