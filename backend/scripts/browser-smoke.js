const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes, randomInt } = require('node:crypto');

const root = path.resolve(__dirname,'../..');
const { chromium } = require(process.env.SG_PLAYWRIGHT || 'playwright');
const azure = process.argv[2] === '--azure';
const base = azure ? 'https://app-sangabriel-dev-c5fybrcwb7ebhwgb.chilecentral-01.azurewebsites.net' :
  'http://127.0.0.1:5502';
const settings = JSON.parse(fs.readFileSync(path.join(root,azure ? '.env.azure.app.json' : '.env.demo.local.json'),'utf8'));
const prefix = azure ? 'azure' : 'local';

async function main() {
  const browser = await chromium.launch({headless:true, executablePath:process.env.SG_CHROMIUM});
  const errors = [];
  const folder = path.join(root,'docs/evidence');
  fs.mkdirSync(folder,{recursive:true});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(12000);
    page.on('pageerror',error => errors.push(error.message));
    page.on('console',message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto(base);
    await page.getByRole('heading',{name:'Centro de Salud San Gabriel',exact:true}).waitFor();
    await page.screenshot({path:path.join(folder,`${prefix}-inicio.png`)});
    await page.getByRole('link',{name:'Iniciar sesión',exact:true}).first().click();
    await page.locator('input[name=email]').fill(settings.DEMO_ADMIN_EMAIL);
    await page.locator('input[name=password]').fill(settings.DEMO_ADMIN_PASSWORD);
    await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click();
    await page.getByRole('heading',{name:'Panel administrativo'}).waitFor();
    await page.getByRole('link',{name:'Gestión',exact:true}).click();
    await page.getByRole('heading',{name:'Gestión del centro'}).waitFor();
    await page.getByLabel('Nombre o DNI').fill('Paciente ficticio actualizado');
    await page.getByRole('button',{name:'Buscar',exact:true}).click();
    await page.getByText(/Paciente ficticio actualizado ·/).first().waitFor();
    await page.screenshot({path:path.join(folder,`${prefix}-gestion.png`)});
    await page.getByRole('button',{name:'Cerrar sesión'}).click();
    await page.waitForURL('**/login');
    await page.goto(base+'/patients');
    await page.waitForURL('**/login');
    await page.setViewportSize({width:390,height:844});
    await page.goto(base+'/register');
    await page.getByLabel('Nombre completo').fill('Paciente prueba navegador');
    await page.getByLabel('DNI ficticio').fill(String(randomInt(10000000,89999999)));
    await page.getByLabel('Correo',{exact:true}).fill(`navegador-${randomBytes(5).toString('hex')}@example.invalid`);
    await page.getByLabel('Contraseña de al menos 12 caracteres').fill(randomBytes(16).toString('hex'));
    await page.getByRole('button',{name:'Crear cuenta'}).click();
    await page.getByRole('heading',{name:'Panel del paciente'}).waitFor();
    await page.getByRole('link',{name:'Buscar médicos'}).click();
    await page.getByRole('heading',{name:'Buscar médicos'}).waitFor();
    const horizontal = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    assert.equal(horizontal,true,'Desbordamiento horizontal del catálogo móvil');
    await page.screenshot({path:path.join(folder,`${prefix}-medicos-movil.png`)});
    assert.deepEqual(errors,[]);
    console.log('Navegador aprobado: inicio, login, panel, gestión, búsqueda, logout, ruta protegida, registro y catálogo móvil');
    console.log('Errores de consola y de página: 0');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
