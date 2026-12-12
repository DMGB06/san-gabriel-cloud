# Modernización tecnológica del Centro de Salud San Gabriel

**UNDC · Cloud Computing · Informe técnico preliminar**

## Problema

Los archivos y sistemas independientes demoran la consulta de historias, complican la programación de citas y limitan el acceso desde distintas áreas. Un fallo del equipo que guarda una copia local puede interrumpir el servicio. Centralizar pacientes, profesionales, citas y atenciones permite aplicar reglas consistentes y preparar la recuperación de datos.

## Alcance

El prototipo debe registrar y consultar pacientes, gestionar médicos, especialidades y citas, registrar observaciones ficticias y consultar el historial por paciente. Los archivos y respaldos se almacenarán en contenedores privados. Los escenarios emplean datos ficticios.

## Fundamentos y diseño

En IaaS, el equipo administraría máquinas, sistema operativo y aplicación. En SaaS, los usuarios consumirían un producto terminado. PaaS permite desplegar la aplicación propia con servicios administrados de ejecución, datos y almacenamiento. El equipo sigue a cargo de aplicación, permisos, red, esquema, datos, costos y comprobaciones de recuperación.

El diseño usa una sola URL HTTPS para React y Express. MySQL almacena entidades relacionadas y Blob conserva documentos y respaldos por separado. La [arquitectura con diagrama](ARCHITECTURE.md) muestra los componentes y el estado de cada integración.

## Implementación y seguridad

La aplicación adaptada compila con Node 22. Express sirve React y la API desde el mismo origen. Se implementaron altas y búsquedas de pacientes, médicos y especialidades, citas con reprogramación y cancelación, atención vinculada a una cita e historial. La interfaz se adaptó al español. El App Service F1 de Chile Central recibió el ZIP y sirve el frontend por HTTPS.

El registro público crea pacientes y rechaza roles de personal. Las cuentas se protegen con bcrypt y sesiones JWT con expiración. La API aplica permisos por registro, usa consultas parametrizadas y limita intentos de autenticación. La base evita dobles reservas mediante índices únicos y guarda la atención y el cierre de la cita juntos. App Service exige HTTPS y MySQL exige transporte seguro. El usuario de ejecución verificó la identidad del servidor mediante TLS desde desarrollo. Storage bloquea acceso anónimo y la identidad administrada de App Service recibe permisos únicamente para documentos.

La base MIT reutilizada aporta diseño React, paneles, rutas Express y el modelo relacional inicial. Se preservó su historial en el merge. Los aportes propios cubren controles por rol, inscripciones transaccionales, integridad de citas y atenciones, integración Blob, pruebas, restauración y despliegue. Consultar la [atribución](UPSTREAM_ATTRIBUTION.md) y la [revisión de seguridad](SECURITY_REVIEW.md).

## Verificación, recuperación y rendimiento

En MySQL local se aprobaron 32 comprobaciones HTTP. La carga de 60 solicitudes a la ruta de salud con cuatro concurrentes registró cero errores y p95 de 25.1 ms. MySQL Azure conserva siete días de copias automáticas y tiene alta disponibilidad desactivada. Se descargó desde Blob privado una copia de las seis tablas con datos ficticios, se verificó su huella SHA-256 y se restauró en un esquema aislado. La restauración tardó 2 064 ms y conservó una cita y una atención. El acceso anónimo a la copia inicial devolvió HTTP 409. Consultar resultados remotos y locales en el [registro de pruebas](TEST_REPORT.md).

## Disponibilidad, escalabilidad y costos

El presupuesto mensual registrado es USD 5 con alertas al 50, 80 y 100 %. MySQL mostró una estimación previa de USD 17.12 mensuales antes de beneficios. Falta una lectura de consumo real. La arquitectura inicial concentra el tráfico en una aplicación y usa una base Burstable. Cualquier propuesta de escalado debe considerar cuotas del plan, carga de conexiones, capacidad de MySQL y costos de alta disponibilidad.

## Conclusión preliminar

El flujo clínico y el control de acceso están verificados localmente. Se comprobó la publicación del frontend y la restauración con datos ficticios en Azure. El estado de la conectividad del contenedor, del flujo público y de su rendimiento se registra en la [bitácora](PROGRESS.md).
