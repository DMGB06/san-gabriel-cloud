# Trazabilidad del examen San Gabriel

Fuente: evaluación final UNDC, páginas 1 y 2. La evidencia funcional disponible corresponde a MySQL y Express locales. La aprobación en Azure requiere repetir las pruebas por HTTPS.

| Requisito | Adaptación y resultado local | Validación pendiente en Azure |
|---|---|---|
| Registrar y consultar pacientes | Autorregistro de paciente y gestión administrativa. Se comprobaron DNI duplicado, búsqueda por DNI y acceso restringido. | Repetir el flujo sobre Azure MySQL. |
| Registrar y administrar citas | Cita, reprogramación, cancelación y acceso por registro probados. En dos reservas simultáneas, una devolvió 201 y otra 409. | Repetir en el entorno desplegado. |
| Registrar atenciones y observaciones | Atención vinculada a cita del médico asignado. Se verificaron registro y bloqueo de duplicación. | Repetir en el entorno desplegado. |
| Consultar historial por paciente | Historial propio probado. Se rechazó acceso al registro ajeno y al historial por administración. | Repetir en el entorno desplegado. |
| Gestionar médicos y especialidades | Altas de especialidad y médico probadas con administración. | Repetir en el entorno desplegado. |
| Almacenar y recuperar en cloud | Express implementa copia de atención a Blob. Se restauraron seis tablas en MySQL local. | TLS, escritura y lectura en contenedor privado, restauración desde Blob. |

| Criterio | Puntos | Entregable y evidencia prevista |
|---|---:|---|
| Análisis del problema | 2.0 | Informe con problema, actores, alcance y correspondencia con requisitos. |
| Dominio conceptual | 2.0 | Justificación de PaaS y responsabilidades del equipo. |
| Diseño de arquitectura | 3.0 | Diagrama con flujo HTTPS, TLS a MySQL, identidad Blob y observación. |
| Implementación y configuración | 4.0 | Código reproducible, compilación, configuración Azure y composiciones verificadas. |
| Pruebas y demostración | 2.0 | Pruebas API y demostración de flujo integral. |
| Disponibilidad, escala y recuperación | 2.0 | Restauración aislada y límites observados de F1 y B1ms. |
| Seguridad, redes y datos | 1.5 | Revisión de autorización y evidencia de TLS, firewall e identidad. |
| Costos y optimización | 1.0 | Consumo observado y estimación por servicio, con alertas presupuestarias. |
| Pensamiento crítico | 1.0 | Decisiones sobre consolidación, privilegios y límites operativos. |
| Evidencias, documentación y dominio | 1.5 | Informe PDF, diagrama, código, capturas y video. |
| Total | 20.0 | |
