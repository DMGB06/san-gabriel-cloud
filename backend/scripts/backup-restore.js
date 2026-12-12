const mysql = require('mysql2/promise');
const { createHash, randomBytes } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { performance } = require('node:perf_hooks');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname,'../..');
const local = process.argv[2] !== '--azure';
const tables = ['users','patients','specialties','doctors','appointments','medical_records'];
const fingerprint = (data) => createHash('sha256').update(data).digest('hex');
const serialize = (data) => JSON.stringify(data);

function az(args) {
  // Los argumentos son constantes o rutas generadas por el script. Azure CLI utiliza la sesión local.
  const result = spawnSync(process.platform === 'win32' ? 'az.cmd' : 'az', args, {
    shell: process.platform === 'win32', stdio: 'ignore', windowsHide: true, timeout:120000
  });
  assert.equal(result.status,0,`Azure Blob ${args[2]} falló`);
}

async function readTables(db) {
  const output = {};
  for (const table of tables) {
    const [metadata] = await db.query(`SHOW COLUMNS FROM \`${table}\``);
    const columns = metadata.filter(column => !/^(STORED|VIRTUAL) GENERATED$/.test(column.Extra)).map(column => column.Field);
    const orderKey = columns.includes('id') ? 'id' : 'name';
    const [rows] = await db.query(`SELECT ${columns.map(mysql.escapeId).join(',')} FROM \`${table}\` ORDER BY \`${orderKey}\``);
    output[table] = {columns, rows};
  }
  return output;
}

async function main() {
  const source = local ? 'san_gabriel_local' : 'san_gabriel';
  const restored = `sg_restore_${randomBytes(6).toString('hex')}`;
  const started = performance.now();
  const settings = JSON.parse(fs.readFileSync(path.join(root,local ? '.env.demo.local.json' : '.env.azure.app.json'),'utf8'));
  const options = {
    host:settings.DB_HOST, port:Number(settings.DB_PORT), user:local?'root':'sgadmin',
    password:local ? settings.DB_PASSWORD : fs.readFileSync(path.join(root,'.env.azure.local'),'utf8').replace(/^\uFEFF/,'').replace(/\r?\n$/,''),
    ssl:local ? undefined : {rejectUnauthorized:true,verifyIdentity:true},
    dateStrings:true,timezone:'Z',multipleStatements:true
  };
  const connection = await mysql.createConnection({...options,database:source});
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(),'sgbackup-'));
  try {
    await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    await connection.query('START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY');
    const snapshot = await readTables(connection);
    await connection.commit();
    const original = serialize({version:1,tables:snapshot});
    const originalPath = path.join(temporary,'original.json');
    fs.writeFileSync(originalPath,original,{flag:'wx',mode:0o600});
    let recovered = original;
    if (!local) {
      const location = ['--account-name','stsangabrieldev','--container-name','backups',
        '--name',`${restored}.json`,'--auth-mode','login','--only-show-errors','-o','none'];
      const pathArgument = (file) => process.platform === 'win32' ? `"${file}"` : file;
      az(['storage','blob','upload',...location,'--file',pathArgument(originalPath),'--overwrite','false']);
      const recoveredPath = path.join(temporary,'recovered.json');
      az(['storage','blob','download',...location,'--file',pathArgument(recoveredPath)]);
      recovered = fs.readFileSync(recoveredPath,'utf8');
      assert.equal(fingerprint(recovered),fingerprint(original),'Huella Blob distinta');
      console.log('Copia privada de Blob recuperada con SHA-256 idéntico');
    }
    const media = JSON.parse(recovered);
    assert.equal(media.version,1);
    const restoreStart = performance.now();
    await connection.query(`CREATE DATABASE \`${restored}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.query(`USE \`${restored}\``);
    await connection.query(fs.readFileSync(path.join(__dirname,'../config/database.sql'),'utf8'));
    await connection.beginTransaction();
    for (const table of tables) {
      const {columns,rows} = media.tables[table];
      assert.deepEqual(columns,snapshot[table].columns);
      const insert = `INSERT INTO \`${table}\` (${columns.map(mysql.escapeId).join(',')})
        VALUES (${columns.map(() => '?').join(',')})`;
      for (const row of rows) {
        await connection.execute(insert, columns.map(column => row[column]));
      }
    }
    const readback = await readTables(connection);
    assert.equal(fingerprint(serialize(readback)),fingerprint(serialize(snapshot)),'La restauración no conserva los datos');
    await connection.commit();
    const counts = Object.fromEntries(tables.map(table => [table,readback[table].rows.length]));
    console.log('Restauración aislada',restored,'conteos',JSON.stringify(counts));
    console.log('ms restauración',Math.round(performance.now()-restoreStart),'ms total',Math.round(performance.now()-started));
  } finally {
    await connection.end();
    for (const file of ['original.json','recovered.json']) {
      const target = path.join(temporary,file);
      if (fs.existsSync(target)) fs.unlinkSync(target);
    }
    fs.rmdirSync(temporary);
  }
}

main().catch(error => { console.error('Copia y restauración fallaron:',error.code || error.message); process.exitCode=1; });
