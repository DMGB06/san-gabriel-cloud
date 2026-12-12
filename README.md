# Centro de Salud San Gabriel

Prototipo académico con datos ficticios. React, Express, Node 22 y MySQL 8.

## Ejecución local

1. Usa Node.js 22 e instala dependencias con `npm ci --prefix backend` y `npm ci --prefix frontend`.
2. Copia `backend/.env.example` a `backend/.env`. Configura el acceso a una instancia MySQL de desarrollo aislada que escuche en loopback y una clave JWT aleatoria de al menos 32 caracteres.
3. Ejecuta `node backend/scripts/bootstrap.js --local`. Genera `.env.demo.local.json` con los parámetros y la cuenta administrativa ficticia.
4. Compila React desde PowerShell con `$env:INLINE_RUNTIME_CHUNK='false'; npm run --prefix frontend build`.
5. Configura `DB_NAME=san_gabriel_local` en `backend/.env`. La aplicación se inicia con `npm start --prefix backend`. Express sirve la web y `/api/health` en el puerto configurado.

## Azure y verificación

Consulta [el procedimiento de despliegue](docs/AZURE_DEPLOY.md), [las pruebas](docs/TEST_REPORT.md) y [la bitácora](docs/PROGRESS.md).

Con la demo local en el puerto 5502, ejecuta `npm --prefix backend test` para correr la suite automática de API.

Base original por Saif Sanadi. Se conserva la licencia MIT, el historial y [la atribución del repositorio](docs/UPSTREAM_ATTRIBUTION.md).
