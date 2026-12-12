const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const local = process.argv[2] === '--local';
const root = path.resolve(__dirname, '../..');
const localEnv = path.join(root, 'backend/.env');
const adminSecret = path.join(root, '.env.azure.local');
const settingsFile = path.join(root, local ? '.env.demo.local.json' : '.env.azure.app.json');
const schemaName = local ? 'san_gabriel_local' : 'san_gabriel';
const host = local ? '127.0.0.1' : 'mysql-sangabriel-dev.mysql.database.azure.com';
const user = local ? 'root' : 'sgadmin';
const random = () => randomBytes(32).toString('hex');

async function main() {
  if (local) process.loadEnvFile(localEnv);
  const password = local ? process.env.DB_PASSWORD : fs.readFileSync(adminSecret,'utf8').replace(/^\uFEFF/, '').replace(/\r?\n$/, '');
  if (!password) throw Error('Falta la contraseña del administrador MySQL');
  const port = local ? Number(process.env.DB_PORT) : 3306;
  const ssl = local ? undefined : { rejectUnauthorized: true, verifyIdentity: true };
  const admin = await mysql.createConnection({ host, port, user, password, ssl, multipleStatements:true, connectTimeout:10000 });
  try {
    await admin.query(`CREATE DATABASE IF NOT EXISTS \`${schemaName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await admin.query(`USE \`${schemaName}\``);
    const schema = fs.readFileSync(path.join(__dirname, '../config/database.sql'),'utf8');
    await admin.query(schema);
    const [columns] = await admin.execute("SHOW COLUMNS FROM patients LIKE 'dni'");
    if (!columns.length) throw Error('El esquema existente necesita una migración explícita');

    const settings = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : {
      DB_HOST:host, DB_PORT:String(port), DB_NAME:schemaName, DB_USER:local?'root':'sg_runtime',
      DB_PASSWORD:local?password:random(), DB_SSL:String(!local), JWT_SECRET:random(),
      DEMO_ADMIN_EMAIL:'admin@sangabriel.example', DEMO_ADMIN_PASSWORD:random()
    };
    if (!fs.existsSync(settingsFile)) fs.writeFileSync(settingsFile, JSON.stringify(settings), {flag:'wx',mode:0o600});
    if (!local) {
      await admin.query("CREATE USER IF NOT EXISTS 'sg_runtime'@'%' IDENTIFIED BY ? REQUIRE SSL", [settings.DB_PASSWORD]);
      await admin.query("GRANT SELECT, INSERT, UPDATE ON san_gabriel.* TO 'sg_runtime'@'%'");
      const runtime = await mysql.createConnection({
        host, port, user:'sg_runtime', password:settings.DB_PASSWORD, database:schemaName, ssl
      });
      try {
        const [rows] = await runtime.query("SHOW SESSION STATUS LIKE 'Ssl_cipher'");
        if (!rows[0]?.Value) throw Error('No se negoció TLS');
        console.log('Conexión TLS del usuario de runtime verificada');
      } finally {
        await runtime.end();
      }
    }
    const [[existing]] = await admin.execute('SELECT id, role FROM users WHERE email=?', [settings.DEMO_ADMIN_EMAIL]);
    if (!existing) {
      await admin.execute(
        "INSERT INTO users (name,email,password,role) VALUES ('Administración de demostración',?,?,'admin')",
        [settings.DEMO_ADMIN_EMAIL, await bcrypt.hash(settings.DEMO_ADMIN_PASSWORD,12)]
      );
    } else if (existing.role !== 'admin') {
      throw Error('Ya existe una cuenta con este correo y otro rol');
    }
    console.log(`Esquema ${schemaName} y cuenta administrativa ficticia preparados`);
  } finally {
    await admin.end();
  }
}

main().catch(error => {
  console.error('Preparación fallida:', error.code || error.message);
  process.exitCode = 1;
});
