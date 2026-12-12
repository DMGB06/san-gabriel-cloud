# Despliegue en los recursos existentes

El sitio usa Azure App Service Linux F1 con Node 22. El archivo ZIP contiene Express, sus dependencias de ejecución y el build React. Consultar el resultado real en [PROGRESS.md](PROGRESS.md).

URL publicada: [Centro de Salud San Gabriel](https://app-sangabriel-dev-c5fybrcwb7ebhwgb.chilecentral-01.azurewebsites.net/).

El perfil aislado del proyecto está en `.env.azure-cli`. Para reutilizarlo desde PowerShell, definir `$env:AZURE_CONFIG_DIR = Join-Path (Get-Location).Path '.env.azure-cli'`. Ese directorio y los archivos de credenciales están excluidos de Git y del paquete.

1. Desde PowerShell, autenticar Azure CLI con MFA y comprobar la suscripción. Mantener HTTPS y autorizar en MySQL solo la IP de desarrollo y las salidas actuales del App Service.
2. Proporcionar únicamente en el equipo la contraseña del administrador `sgadmin` mediante `Read-Host -AsSecureString`, guardándola en `.env.azure.local`, excluido de Git. Ejecutar `node backend/scripts/bootstrap.js --azure` para inicializar el esquema `san_gabriel`, iniciar una cuenta administrativa ficticia y validar la conexión TLS de `sg_runtime`.
3. Habilitar la identidad administrada del sitio. Asignar Storage Blob Data Contributor al contenedor `medical-documents` únicamente. El operador de copias necesita acceso de datos al contenedor `backups` para ejecutar la restauración de prueba con `--auth-mode login`.
4. Compilar el frontend con Node 22 y `INLINE_RUNTIME_CHUNK=false`. Ejecutar `scripts/package-azure.ps1 -NodeDirectory <carpeta-node22>` para generar el ZIP en la carpeta temporal `sangabriel-release`.
5. Ejecutar `scripts/deploy-azure.ps1 -ZipPath <ruta-zip>`. Usa los parámetros en `.env.azure.app.json`, omitidos en el paquete, y establece el comando de arranque `node backend/server.js`. La cuenta administrativa de demostración queda en el archivo local, fuera de las variables de App Service.
6. Verificar la página de inicio y GET `/api/health`, después ejecutar `node backend/scripts/smoke.js --azure`, `node backend/scripts/load.js --azure` y `node backend/scripts/backup-restore.js --azure`. Las pruebas crean únicamente registros sintéticos. La restauración usa un esquema nuevo cuyo nombre empieza con `sg_restore_`.

La base de demostración incluye una médica y un paciente ficticios. `node backend/scripts/seed-azure-demo.js` crea las cuentas y guarda sus claves aleatorias en `.env.azure.demo.json`. Las credenciales de administración están en las propiedades `DEMO_ADMIN_EMAIL` y `DEMO_ADMIN_PASSWORD` de `.env.azure.app.json`. Consultar estos valores solo en el equipo de desarrollo.

Para mostrar la versión de desarrollo, `node backend/scripts/seed-azure-demo.js --local` usa el esquema local y guarda las cuentas de paciente y médica en `.env.demo.roles.local.json`. La demostración levantada usa el puerto 5502.

Fuentes: [Azure CLI webapp](https://learn.microsoft.com/en-us/cli/azure/webapp), [despliegue ZIP](https://learn.microsoft.com/en-us/azure/app-service/deploy-run-package), [identidad de aplicación](https://learn.microsoft.com/en-us/azure/app-service/reference-app-settings).
