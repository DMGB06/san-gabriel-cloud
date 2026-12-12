# Trazabilidad del examen San Gabriel

Fuente: evaluación final UNDC, páginas 1 y 2. Corte: auditoría estática del candidato MIT `5ecefc1`. La cobertura de código requiere pruebas antes de considerarse aprobada.

| Requisito | Base inspeccionada | Validación de aceptación |
|---|---|---|
| Registrar y consultar pacientes | Autorregistro y perfil de cuenta. Falta gestión de pacientes por personal. | Crear y buscar por DNI ficticio, rechazar duplicados, comprobar acceso por rol. |
| Registrar y administrar citas | API y UI de citas. Reserva con búsqueda previa y permisos parciales. | Crear, reprogramar y cancelar. Solo una reserva ante dos solicitudes simultáneas y acceso denegado a citas ajenas. |
| Registrar atenciones y observaciones | API de historias médicas. Falta validar la cita, su médico y la unicidad de atención. | Registrar con médico asignado y comprobar rechazo de atención duplicada. |
| Consultar historial por paciente | Listado con filtro de paciente y permisos parciales. | Consultar cronológicamente con médico autorizado y rechazar accesos ajenos. |
| Gestionar médicos y especialidades | Catálogo de médicos y departamentos derivados de perfiles. | Alta y consulta de especialidad y médico con rol administrador. |
| Almacenar y recuperar en cloud | MySQL y cuenta Storage existentes. Aplicación sin integración comprobada. | Verificar flujo por HTTPS y recuperar un archivo desde Blob privado. |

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
