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

## Pruebas de aplicación

Pendientes de integración y despliegue: compilación, login válido e inválido, pacientes y DNI, médicos y especialidades, citas y concurrencia, atenciones e historial, permisos, lectura y escritura Blob, persistencia, restauración y rendimiento. Los casos de aceptación están en la [matriz de requisitos](REQUIREMENTS_MATRIX.md).
