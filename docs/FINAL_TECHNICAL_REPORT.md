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

La infraestructura existente se verificó con Azure CLI. App Service exige HTTPS. MySQL exige transporte seguro y tiene una IP autorizada. Storage bloquea el acceso anónimo. La aplicación candidata se auditó en la revisión `5ecefc1`. Contiene React, Express, MySQL, JWT y bcryptjs. El flujo de despliegue requiere autorización académica, preparación del código y configuración de las conexiones.

La [revisión de seguridad](SECURITY_REVIEW.md) registra los controles pendientes para asignación de citas, propiedad de historiales, funciones clínicas, validación y TLS. La [atribución](UPSTREAM_ATTRIBUTION.md) conserva el origen de la base propuesta.

## Verificación, recuperación y rendimiento

Las comprobaciones realizadas y sus límites están en el [registro de pruebas](TEST_REPORT.md). Se verificaron siete días de retención en MySQL y alta disponibilidad desactivada. Una prueba de restauración deberá levantar una copia en un esquema aislado, verificar conteos y relaciones y registrar duración. La latencia deberá medirse sobre la aplicación propia desplegada.

## Disponibilidad, escalabilidad y costos

El presupuesto mensual registrado es USD 5 con alertas al 50, 80 y 100 %. MySQL mostró una estimación previa de USD 17.12 mensuales antes de beneficios. Falta una lectura de consumo real. La arquitectura inicial concentra el tráfico en una aplicación y usa una base Burstable. Cualquier propuesta de escalado debe considerar cuotas del plan, carga de conexiones, capacidad de MySQL y costos de alta disponibilidad.

## Conclusión preliminar

Los servicios administrados están disponibles y el proyecto tiene trazabilidad frente a la rúbrica. La validación del flujo clínico, el despliegue y la recuperación quedan pendientes. La [bitácora](PROGRESS.md) contiene el estado de ejecución.
