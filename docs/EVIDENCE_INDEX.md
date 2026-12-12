# Inventario de evidencias

| ID | Evidencia | Estado |
|---|---|---|
| EV01–EV04 | Inventario Azure, estado del sitio, configuración de MySQL y de Storage | Comandos ejecutados. Resultados en [TEST_REPORT.md](TEST_REPORT.md). |
| EV05 | Regla de un host y transporte obligatorio MySQL | Comprobados por Azure CLI. |
| EV06 | Revisión, licencia y rutas originales | [UPSTREAM_ATTRIBUTION.md](UPSTREAM_ATTRIBUTION.md) y [SECURITY_REVIEW.md](SECURITY_REVIEW.md). |
| EV07 | URL pública mostrando la aplicación y `/api/health` | La URL muestra la bienvenida de Azure. `/api/health` devuelve 404. Capturas funcionales pendientes. |
| EV08–EV12 | Pacientes, médicos y especialidades, citas, atenciones e historial | Casos HTTP locales aprobados. [Gestión local](evidence/local-gestion.png). Capturas públicas pendientes. |
| EV13–EV15 | Permisos, Blob privado y restauración | Permisos y restauración lógica probados localmente. Blob sigue pendiente en Azure. |
| EV16–EV18 | Presupuesto y consumo, rendimiento, interfaz móvil | Presupuesto en bitácora. Medición local en el registro de pruebas. [Catálogo móvil local](evidence/local-medicos-movil.png). |
| EV19 | Inicio de la interfaz compilada | [Captura local](evidence/local-inicio.png). |

Para la entrega, asociar cada captura con la fecha, el entorno y el caso probado. Preservar los originales y ocultar credenciales e información personal en la copia de entrega.

El [informe preliminar](INFORME_PRELIMINAR.pdf), el [diagrama propuesto](DIAGRAMA_PROPUESTO.pdf) y el [guion](VIDEO_SCRIPT.md) están preparados para incorporar los resultados del despliegue.
