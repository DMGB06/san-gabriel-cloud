const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const local = process.argv.includes('--local');
const settings = JSON.parse(fs.readFileSync(path.join(root,local ? '.env.demo.local.json' : '.env.azure.app.json'),'utf8'));
const credentials = path.join(root,local ? '.env.demo.roles.local.json' : '.env.azure.demo.json');
const demo = fs.existsSync(credentials) ? JSON.parse(fs.readFileSync(credentials,'utf8')) : {
  doctor: { email:'medico@sangabriel.example', password:randomBytes(24).toString('hex') },
  patient: { email:'paciente@sangabriel.example', password:randomBytes(24).toString('hex') }
};

async function demoAccount(db, kind, name) {
  const account = demo[kind];
  const [[known]] = await db.execute('SELECT id,role,password FROM users WHERE email=?',[account.email]);
  if (known) {
    if (known.role !== kind || !await bcrypt.compare(account.password,known.password)) {
      throw new Error('Una cuenta de demostración ya existe con otra configuración');
    }
    return known.id;
  }
  const hash = await bcrypt.hash(account.password,12);
  const [result] = await db.execute(
    'INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name,account.email,hash,kind]
  );
  return result.insertId;
}

async function main() {
  const expectedHost = local ? '127.0.0.1' : 'mysql-sangabriel-dev.mysql.database.azure.com';
  const expectedDb = local ? 'san_gabriel_local' : 'san_gabriel';
  if (settings.DB_HOST !== expectedHost || settings.DB_NAME !== expectedDb) {
    throw new Error('Base de demostración inesperada');
  }
  if (!fs.existsSync(credentials)) {
    fs.writeFileSync(credentials,JSON.stringify(demo),{flag:'wx',mode:0o600});
  }
  const db = await mysql.createConnection({
    host:settings.DB_HOST,port:Number(settings.DB_PORT),user:settings.DB_USER,
    password:settings.DB_PASSWORD,database:settings.DB_NAME,
    ssl:local ? undefined : {rejectUnauthorized:true,verifyIdentity:true},connectTimeout:10000
  });
  try {
    await db.beginTransaction();
    const doctorUser = await demoAccount(db,'doctor','Médica de demostración');
    const patientUser = await demoAccount(db,'patient','Paciente ficticio actualizado');
    const specialty = 'Medicina general';
    const department = 'Consulta externa';
    await db.execute(
      'INSERT INTO specialties (name,department) VALUES (?,?) ON DUPLICATE KEY UPDATE name=name',
      [specialty,department]
    );
    await db.execute(`INSERT INTO doctors (user_id,department,specialization)
      VALUES (?,?,?) ON DUPLICATE KEY UPDATE user_id=user_id`,[doctorUser,department,specialty]);
    const [[knownPatient]] = await db.execute('SELECT id FROM patients WHERE user_id=?',[patientUser]);
    if (!knownPatient) {
      await db.execute('INSERT INTO patients (user_id,dni) VALUES (?,?)',[patientUser,'00000001']);
    }
    const [[doctor]] = await db.execute('SELECT id FROM doctors WHERE user_id=?',[doctorUser]);
    const [[patient]] = await db.execute('SELECT id FROM patients WHERE user_id=?',[patientUser]);
    const [[knownCare]] = await db.execute(
      'SELECT id FROM medical_records WHERE patient_id=? AND doctor_id=? LIMIT 1',[patient.id,doctor.id]
    );
    if (!knownCare) {
      const [visit] = await db.execute(`INSERT INTO appointments
        (patient_id,doctor_id,appointment_date,appointment_time,status,reason)
        VALUES (?,?,UTC_DATE()-INTERVAL 2 DAY,'09:00:00','completed','Visita ficticia de demostración')`,
      [patient.id,doctor.id]);
      await db.execute(`INSERT INTO medical_records
        (patient_id,doctor_id,appointment_id,diagnosis,notes,record_date)
        VALUES (?,?,?,'Observación ficticia','Atención preparada para demostrar el historial',UTC_DATE()-INTERVAL 2 DAY)`,
      [patient.id,doctor.id,visit.insertId]);
    }
    await db.commit();
    console.log('Datos ficticios listos: especialidad, médica, paciente y atención');
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    await db.end();
  }
}

main().catch(error=>{ console.error('Preparación de demostración:',error.code || error.message); process.exitCode=1; });
