# Registro de comprobaciones

## Infraestructura y revisión estática

| Comprobación | Resultado observado |
|---|---|
| `az resource list -g rg-sangabriel-dev` | Devuelve App Service, su plan, MySQL y Storage en Chile Central. |
| `az webapp show` | App Service en estado Running, HTTPS obligatorio, identidad vacía. |
| `az webapp config show` y `az appservice plan show` | Plan F1, runtime `NODE\|22-lts`, TLS mínimo 1.2, inicio personalizado y health check sin configurar. |
| `az mysql flexible-server show` | Ready, MySQL 8.0.21, Standard_B1ms, copia automática con siete días de retención y alta disponibilidad desactivada. |
| `az mysql flexible-server firewall-rule list` | Una regla IPv4 de un único host. |
| `az mysql flexible-server parameter show` para `require_secure_transport` | ON. |
| `az storage account show` | Standard LRS, HTTPS obligatorio, TLS 1.2 mínimo, acceso anónimo bloqueado. |
| HTTPS al sitio público desde el equipo de desarrollo | El primer HEAD venció a los 15 s. El segundo devolvió HTTP 200. GET de la raíz devolvió HTTP 200 con el título `Microsoft Azure App Service - Welcome`. GET de `/api/health` devolvió HTTP 404. |
| `git rev-parse upstream/main` | Base auditada en la revisión `5ecefc1324c19121b2741979ac09bd4971ed1338`. |
| `node --version` con binario temporal | Node 22.24.0. La instalación global conserva Node 26.13.1. |
| `npm audit --omit=dev` sobre los lockfiles originales | Bloqueo de dependencias. Backend: 10 hallazgos, 1 crítico y 8 altos. Frontend: 101 hallazgos, 4 críticos y 40 altos. Exposición en ejecución pendiente de revisión. |
| `az consumption usage list`, del 1 al 11 de diciembre, filtrado por grupo | Lista vacía. El importe facturado permanece sin confirmar. |

## Pruebas locales de aplicación

Node 22.24.0, MySQL Community 8.0.46 aislado en loopback, build React servido por Express.

### Ejecución automatizada

Con la aplicación local disponible en `http://127.0.0.1:5502`, ejecutar desde la raíz con Node 22:

```powershell
npm --prefix backend test
npm --prefix backend run test:load
npm --prefix backend run test:restore
```

La prueba de API crea sus propios registros ficticios y falla ante códigos o datos inesperados. La prueba de carga ejecuta 60 solicitudes de salud con concurrencia 4. La prueba de restauración requiere la base local preparada por el script de inicialización y conserva el resultado en un esquema separado. Para Azure, agregar `-- --azure` al comando y usar la configuración local de ese entorno. La prueba de navegador usa `backend/scripts/browser-smoke.js` con Playwright y Chromium. Estas suites se ejecutan por comando desde el equipo.

### Modelo de casos

| Caso | Precondición | Acción | Resultado esperado |
|---|---|---|---|
| CP01 · Inicio de sesión | Cuenta ficticia existente | Enviar credenciales válidas e inválidas | HTTP 200 con sesión o HTTP 401, según el caso. |
| CP10 · Reserva concurrente | Médico, paciente y un turno libre | Enviar dos solicitudes al mismo turno en paralelo | Un HTTP 201 y un HTTP 409. |
| CP18 · Acceso a historial | Una atención pertenece a otro paciente | Consultar la atención con la segunda cuenta | HTTP 404 y sin información clínica. |
| CP24 · Restauración aislada | Copia lógica disponible | Recuperar y cargar las seis tablas en otro esquema | Misma huella SHA-256 y mismos conteos. |

| Prueba | Resultado |
|---|---|
| Línea base upstream | HTTP 200 en raíz. Registro y login devolvieron 500 al omitir el puerto configurado. |
| Build React con Node 22 y `CI=true` | Compilación correcta, con avisos sobre la antigüedad de los datos de Browserslist. |
| `npm --prefix backend test` | 32 comprobaciones aprobadas. Incluye login, rol público, DNI, catálogo, citas, reprogramación, cancelación, atención e historial. [Salida real](evidence/local-smoke.txt). |
| Reserva simultánea | Una petición 201 y otra 409. La integridad se impone mediante índices únicos. |
| Autorización | Sin sesión 401. Rol privilegiado en registro 403. Registros ajenos de citas e historias 404. Administración sin acceso clínico 403. |
| `node backend/scripts/load.js` | 60 solicitudes, 4 concurrentes, 0 errores, promedio 8.4 ms, p95 25.1 ms, 368.2 solicitudes/s. Medición de `/api/health` local; no representa rendimiento en Azure. |
| `node backend/scripts/backup-restore.js` | Recuperación en esquema aislado. Huella idéntica en seis tablas. Restauración 258 ms, ejecución total 316 ms. |
| Auditoría de dependencias de ejecución backend | Cero hallazgos luego de actualizar dependencias y fijar `proxy-addr`. |
| Chromium con build local | Aprobó inicio, login, panel, gestión, búsqueda, logout, ruta protegida, registro y catálogo a 390 px, con cero errores de consola y página. La primera ejecución detectó desbordamiento móvil, corregido antes de repetir. |
| Proceso separado desde ZIP extraído | Salud HTTP 200, ruta SPA HTTP 200 y ruta API desconocida HTTP 404 JSON. |

## Verificación Azure

| Prueba | Resultado |
|---|---|
| OneDeploy y arranque | Estado 4 y completo. Node 22 LTS y comando `node backend/server.js`. |
| Página pública | HTTP 200 con contenido de San Gabriel. [Captura](evidence/azure-inicio.png). |
| Preparación de MySQL | Conexión con verificación TLS del usuario de runtime confirmada desde desarrollo. |
| Firewall | 13 IPv4 de salida informadas por App Service, cada una con regla individual. El contenedor reveló una IPv4 adicional entre las posibles salidas, en proceso de aplicación. |
| Almacenamiento de respaldos | Transferencia segura. Copia privada subida y recuperada con SHA-256 idéntico. HEAD anónimo sobre esa copia devolvió HTTP 409 con acceso público denegado. |
| Restauración de la base inicial | Esquema separado con seis tablas, una cuenta administrativa y cero filas clínicas. 1 568 ms de restauración, 6 989 ms total. [Salida real](evidence/azure-restauracion.txt). |
| Restauración con datos ficticios | Huella SHA-256 idéntica. Esquema separado con tres usuarios, un paciente, una especialidad, un médico, una cita y una atención. 2 064 ms de restauración y 7 758 ms total. [Salida real](evidence/azure-restauracion-demo.txt). |

El flujo integral, la lectura y escritura de documentos desde App Service, la persistencia tras reinicio y el rendimiento público requieren la finalización de la prueba de conectividad del contenedor.
