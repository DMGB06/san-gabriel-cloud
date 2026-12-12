# San Gabriel Cloud — Plan maestro y seguimiento

**Versión:** 1.0 · **Actualizado:** 11 de diciembre de 2026

**Estado:** Fase 0 en curso; fase 1 pendiente de ejecución.

**Propósito:** completar el examen final de Cloud Computing de la UNDC, mediante un prototipo funcional, evidencia auténtica y documentación propia.

## 1. Cómo utilizar este archivo

Este archivo es la referencia principal del proyecto. Puede añadirse a las fuentes del Proyecto de ChatGPT y copiarse al repositorio como `docs/PLAN.md`. No sustituye el PDF oficial del examen.

Comandos de conversación:
- **Estado:** mostrar el estado de todas las fases y el bloqueo actual.
- **Fase X:** recuperar la fase indicada con sus pasos y prompt para Codex.
- **Continuar:** retomar el último paso pendiente confirmado; si hay un error, resolverlo y volver a ese paso.
- **Siguiente paso:** mostrar solo la siguiente acción concreta.
- **Prompt Codex:** devolver instrucciones de la actividad actual.
- **Actualizar progreso:** registrar las comprobaciones nuevas, evidencias, bloqueos y siguiente acción. No declarar completado lo que no se haya comprobado.

Mantener `docs/PROGRESS.md` como bitácora viva del repositorio. Tras cada fase, registrar fecha, commit, resultados, evidencias, riesgos y siguiente acción. Si se utiliza una copia de este plan en ChatGPT, actualizarla cuando cambie el alcance; no asumir sincronización automática.

## 2. Estado actual y decisiones

| Fase | Estado | Responsable | Dependencia |
|---|---|---|---|
| 0. Verificar Azure | En curso | Usuario | — |
| 1. Importar y auditar repositorio | Pendiente | Codex | Puede avanzar en paralelo con 0 |
| 2. Ejecutar localmente | Pendiente | Codex | 1 |
| 3. Adaptar sistema | Pendiente | Codex | 2 |
| 4. Seguridad y preparación cloud | Pendiente | Codex | 3 |
| 5. Infraestructura Azure | Pendiente | Usuario | 0, 4 |
| 6. Despliegue | Pendiente | Usuario + Codex | 5 |
| 7. Pruebas | Pendiente | Codex + usuario | 6 |
| 8. Respaldo, recuperación y costos | Pendiente | Codex + usuario | 6, 7 |
| 9. Evidencias y revisión final | Pendiente | Usuario + Codex | 7, 8 |
| 10. Informe técnico | Pendiente | Usuario + ChatGPT | 9 |
| 11. Diagrama, video y entrega | Pendiente | Usuario + ChatGPT | 9, 10 |

### Punto de reanudación — fase 0

- [x] Azure for Students identificado como activo y rol Propietario confirmado por el usuario.
- [x] Crédito disponible de USD 100 mostrado en Education Hub; consumo inicial 0.
- [x] Cuenta institucional para Azure y cuenta personal GitHub DMGB06 para desarrollo.
- [x] Repositorio personal identificado en el formulario de Azure, rama main.
- [x] Repositorio base seleccionado provisionalmente.
- [ ] Confirmar creación del presupuesto mensual de USD 5 y alertas 50/80/100 %.
- [ ] Identificar regiones permitidas y restricciones de políticas.
- [ ] Verificar App Service Linux Node.js y plan F1 o alternativa económica autorizada.
- [ ] Verificar MySQL Flexible Server, región, tamaño, cuota y costo real estimado.
- [ ] Verificar Storage Account Standard LRS, región y costo.
- [ ] Verificar herramientas locales y conservar evidencias.

**Bloqueo anterior:** Static Web Apps rechazó una validación por infracción de políticas; además el formulario mostraba Standard y región centralus. La causa específica no se ha confirmado. Static Web Apps ya no forma parte de la arquitectura objetivo, pero las restricciones de la suscripción deben comprobarse en los nuevos recursos. No asumir que hay recursos creados ni que el presupuesto quedó guardado.

**Siguiente acción:** abrir Azure Policy > Asignaciones y revisar regiones permitidas; después abrir el formulario de App Service, elegir Linux, Node.js LTS y F1, y comprobar regiones y validación sin crear recursos de pago. En paralelo, Codex puede auditar el repositorio.

## 3. Alcance y arquitectura

- Original: https://github.com/saifsanadi26/Hospital-Managemet-and-Appointment-Booking
- Destino: https://github.com/DMGB06/san-gabriel-cloud (privado, rama main).
- Stack previsto: React, Node.js/Express, MySQL, autenticación existente JWT/bcrypt sujeta a auditoría.
- Azure: App Service (frontend compilado y API Express en una URL), MySQL Flexible Server (datos), Blob Storage privado (archivos y respaldos), Azure Monitor y Cost Management.
- Sin VM propia, Docker obligatorio, Redis, Cosmos DB, Kubernetes ni Terraform. No cambiar de arquitectura sin una justificación técnica y aprobación del usuario.
- Datos exclusivamente ficticios. Confirmar licencia MIT y condiciones de reutilización en el repositorio original, conservar atribución e historial; confirmar que el docente admite código reutilizado.
- La arquitectura es una propuesta hasta comprobar que la suscripción permita crear servicios en las regiones y planes elegidos. El plan gratuito de App Service tiene limitaciones; no afirmar que MySQL o Blob serán gratis sin verificar.

Flujo: usuarios → HTTPS → Azure App Service (React + Express/API) → MySQL por TLS y Blob Storage privado. Azure Monitor observa la aplicación y Cost Management permite controlar consumo. GitHub Actions automatiza compilación, pruebas y despliegue. Evitar exposición pública de bases y secretos.

## 4. Requisitos oficiales del examen

Fuente: `Ex final 2026-2 Cloud J (1).pdf`, página 1 (caso, requerimientos y entregables) y página 2 (lista de verificación y cotejo).

Funcionales: registrar y consultar pacientes; registrar y administrar citas; registrar atenciones y observaciones médicas de prueba; consultar historial de atenciones; gestionar información básica de médicos y especialidades; almacenar y recuperar información desde servicios cloud.

No funcionales: seguridad, disponibilidad, escalabilidad, respaldo, rendimiento y costos. No se exige un proveedor concreto, VM, arquitectura empresarial, farmacia, facturación, IA ni una cantidad específica de pruebas o duración del video en el PDF.

Entregables: informe técnico PDF; diagrama de arquitectura; código y configuraciones; evidencias auténticas; video demostrativo.

| Criterio oficial | Puntos | Fases |
|---|---:|---|
| Análisis del problema | 2.0 | 1, 10 |
| Dominio conceptual de Cloud Computing | 2.0 | 0, 5, 8, 10 |
| Diseño de arquitectura | 3.0 | 1, 4, 5, 11 |
| Implementación y configuraciones | 4.0 | 2–6 |
| Pruebas y demostración funcional | 2.0 | 7, 11 |
| Disponibilidad, escalabilidad y recuperación | 2.0 | 7, 8 |
| Seguridad, redes y gestión de datos | 1.5 | 4, 5, 7 |
| Costos y optimización | 1.0 | 0, 8 |
| Pensamiento crítico y decisiones técnicas | 1.0 | 1, 4, 8, 10 |
| Evidencias, documentación y dominio individual | 1.5 | 9–11 |
| Total | 20.0 | Cobertura planificada, no nota garantizada |

## Fase 0 — Verificación de Azure

**Por qué primero:** evita adaptar código a servicios bloqueados o caros. No crear recursos de pago sin autorización; conservar límite de gasto de Azure for Students.

1. Portal https://portal.azure.com/ > Suscripciones > Azure for Students: verificar estado, rol y costo. Education > saldo. Guardar capturas redactando identificadores innecesarios.
2. Suscripción > Administración de costos > Presupuestos: verificar `budget-sangabriel-dev`, USD 5 mensuales, alertas de costo real 50/80/100 %, correo propio. Las alertas no detienen el gasto.
3. Azure Policy > Asignaciones: https://portal.azure.com/#view/Microsoft_Azure_Policy/PolicyMenuBlade/~/Assignments. Buscar Allowed resource deployment regions / Allowed locations y consultar parámetros. Si no son visibles, revisar errores de validación del recurso. No modificar políticas institucionales.
4. App Services > Crear > Aplicación web: suscripción estudiantil, grupo `rg-sangabriel-dev`, nombre `app-sangabriel-dev` (sufijo único si corresponde), publicar código, Linux, Node.js LTS compatible, región permitida, F1 si disponible. Registrar plan y costo; no crear aún.
5. Azure Database for MySQL Flexible Server > Crear: misma región si viable, MySQL compatible con el proyecto, Burstable, B1ms o tamaño económico disponible, alta disponibilidad desactivada inicialmente, almacenamiento mínimo adecuado, retención propuesta 7 días y respaldo local. Verificar si aplica beneficio gratuito y estimar costo incluso si no aplica.
6. Storage Accounts > Crear: Standard, LRS, StorageV2, región permitida, acceso anónimo deshabilitado. Nombre único alfanumérico minúsculo `stsangabrieldev` + sufijo. Registrar costo.
7. PowerShell: `node --version`, `npm --version`, `git --version`, `mysql --version`, `az --version`. Registrar herramientas faltantes; instalar solo las necesarias.
8. Guardar evidencia de estado, saldo, presupuesto, regiones, formularios y versiones. Si un servicio queda bloqueado, documentar error exacto y validar una alternativa antes de continuar con esa dependencia.

**Cierre:** planes, regiones, restricciones y estimaciones comprobados. La disponibilidad definitiva se confirma con el despliegue real.

## Fase 1 — Importar y auditar el repositorio

**Por qué ahora:** entender el código, licencia y brechas antes de tocar la lógica. Puede realizarse mientras se verifica Azure.

En PowerShell, en la carpeta de trabajo:

```powershell
git clone https://github.com/DMGB06/san-gabriel-cloud.git
cd san-gabriel-cloud
git remote add upstream https://github.com/saifsanadi26/Hospital-Managemet-and-Appointment-Booking.git
git fetch upstream
git remote -v
git switch -c feat/import-base
code .
```

Si el repositorio ya existe localmente, no clonarlo de nuevo. Inspeccionar ramas y remotos antes de añadir upstream. Copiar el PDF original a `docs/examen-final-cloud.pdf` localmente; no publicarlo si no corresponde. Entregar a Codex estas instrucciones y las reglas permanentes del final del plan.

### Prompt Codex — fase 1

> Actúa como ingeniero senior, arquitecto cloud y QA. Lee docs/examen-final-cloud.pdf y sus diez criterios. Inspecciona upstream, licencia, estructura, dependencias, scripts SQL, rutas y funcionalidades reales. Integra el código conservando historial y atribución; si las historias Git son independientes, inspecciona y resuelve la integración sin sobrescribir trabajo existente. Identifica instrucciones de instalación, credenciales de ejemplo, vulnerabilidades y brechas. Genera matriz de trazabilidad de requerimientos, módulos, pruebas y rúbrica; arquitectura actual y propuesta Azure; plan mínimo de adaptación. Utiliza las skills pertinentes. No reescribas el sistema, no crees recursos cloud y no inventes pruebas. Genera docs/PROJECT_PLAN.md, REQUIREMENTS_MATRIX.md, ARCHITECTURE.md, SECURITY_REVIEW.md y UPSTREAM_ATTRIBUTION.md. Detalla riesgos y siguiente acción.

**Cierre:** código importado con permiso de reutilización confirmado, auditoría estática y brechas registradas. Todavía no afirmar que funciona.

## Fase 2 — Ejecutar localmente

**Por qué ahora:** obtener una línea base antes de introducir cambios.

1. Revisar package.json, lockfiles, README, SQL y variables reales. Instalar dependencias reproducibles con el gestor adecuado en frontend y backend.
2. Preparar MySQL de desarrollo (no requiere VM; Docker es opcional), crear BD exclusiva e inicializar tablas y datos ficticios.
3. Configurar .env local no versionado. Desactivar de forma controlada el correo externo si impide flujos.
4. Arrancar frontend y backend con scripts originales; verificar compilación y flujo paciente → cita → atención → historial. Probar roles.

### Prompt Codex — fase 2

> Inicializa y valida el sistema original localmente. Inspecciona versiones, lockfiles, scripts y variables antes de instalar. Configura MySQL local exclusivo con datos ficticios. Corrige únicamente problemas que bloqueen la ejecución y documenta cualquier servicio externo deshabilitado. Ejecuta login, pacientes, médicos, citas, atenciones, historial, permisos y build; distingue funcionalidades faltantes de fallos. Conserva logs reales y un reporte de línea base con comandos reproducibles. No rediseñes ni avances si la aplicación no inicia.

**Cierre:** sistema arrancando, conectado a MySQL y build verificado; resultados y brechas reales documentados.

## Fase 3 — Adaptar al Centro de Salud San Gabriel

**Por qué ahora:** completar el alcance obligatorio sin rehacer el repositorio ni agregar módulos ajenos.

1. Traducir al español y cambiar identidad visual. Adaptar DNI, teléfonos y zona America/Lima cuando corresponda.
2. Implementar o comprobar registro, consulta, búsqueda y edición de pacientes por personal autorizado; médicos y especialidades.
3. Implementar citas, reprogramación, cancelación, validación de fechas y prevención de conflictos concurrentes.
4. Implementar atención y observaciones ficticias, historial cronológico, evitar duplicados y validar acceso por paciente/médico.
5. Revisar roles actuales (administrador, médico, paciente); agregar recepción si se necesita. Administrador gestiona catálogos y permisos; recepción gestiona pacientes y citas sin acceso clínico; médico registra atención y consulta historiales autorizados. Conservar rol paciente si es útil y seguro.
6. Dashboard simple basado en datos reales; interfaz responsive y accesible. No implementar farmacia, IA, hospitalización ni facturación.

### Prompt Codex — fase 3

> Adapta el proyecto al caso San Gabriel siguiendo la matriz del examen. Reutiliza código, traduce UI, adapta formularios peruanos, completa gestión de pacientes, médicos, especialidades, citas, atenciones y observaciones, historial y permisos. Evita doble reserva bajo concurrencia y duplicación de atenciones. Revisa autorización en backend, no solo UI. Usa datos ficticios y un dashboard conectado. Mantén diseño consistente, responsive y accesible, sin rediseño innecesario. Aplica separación de responsabilidades, validaciones, manejo de errores y paginación donde aporte valor. Ejecuta pruebas de cada módulo y regresión, documenta cambios y actualiza trazabilidad.

**Cierre:** todos los requisitos funcionales obligatorios probados localmente.

## Fase 4 — Seguridad y preparación cloud

**Por qué ahora:** verificar que la aplicación sea desplegable y no exponer datos ni secretos.

- Configurar Express para servir el frontend compilado y `/api`, con fallback SPA que no intercepte API, rutas relativas y `process.env.PORT`.
- Scripts reproducibles de instalación, build, start y test. Detectar salida real de React (build/dist), no asumir Vite.
- Pool MySQL y TLS con validación de certificados. Variables de entorno y .env.example sin secretos.
- Validar JWT, expiración, bcrypt, permisos por operación y registro, prevención de escalada de privilegios, inyección SQL, XSS, IDOR, CORS y límites de login.
- Endpoint `/api/health` sin detalles sensibles; logs sin datos médicos ni tokens.
- Integrar Blob privado mediante identidad administrada si disponible; preparar scripts de inicialización y GitHub Actions con pruebas previas a despliegue.

### Prompt Codex — fase 4

> Prepara una aplicación Node.js única para Azure App Service. Mantén frontend y backend separados en desarrollo y sirve el build real desde Express en producción. Implementa los puntos de seguridad y despliegue descritos en esta fase. Revisa dependencias, compatibilidad de Node, certificados TLS, rutas, secretos, roles, rate limits, logs, health check, scripts y Blob Storage privado. Genera documentación de variables y configuración de Azure. Ejecuta build, arranque en modo producción y pruebas de regresión locales. No crees recursos cloud ni desactives controles para solucionar errores.

**Cierre:** compilación y modo producción local funcionando desde una sola URL, con seguridad y pruebas comprobadas.

## Fase 5 — Crear infraestructura Azure

**Por qué ahora:** los servicios y configuraciones se crean después de validar viabilidad y preparación del código.

1. Crear grupo `rg-sangabriel-dev`, región permitida. Etiquetas Project=SanGabriel, Environment=Development, Purpose=Academic, Course=CloudComputing.
2. Crear MySQL con plan/costo aprobado en fase 0. TLS habilitado. Agregar temporalmente IP propia si hace falta para inicializar. Crear BD `sangabriel`, ejecutar SQL revisado, crear usuario de aplicación con privilegios mínimos y comprobar tablas. No abrir todas las IP.
3. Crear Storage Account Standard LRS; contenedores privados `medical-documents` y `backups`. Deshabilitar acceso anónimo.
4. Crear App Service Linux Node.js con plan aprobado. HTTPS obligatorio; habilitar identidad administrada si disponible y autorizar únicamente permisos necesarios en Blob. Revisar IPs de salida y autorizar conexiones necesarias en MySQL; retirar regla temporal local cuando deje de ser necesaria. Si el plan no ofrece una función, documentar alternativa segura.
5. Configurar variables de aplicación en portal conforme a nombres reales definidos por Codex: NODE_ENV, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_SSL, JWT_SECRET, AZURE_STORAGE_ACCOUNT, nombres de contenedores. No compartir ni versionar valores secretos.
6. Revisar métricas, presupuesto y saldo. Application Insights solo si aporta evidencia y se confirma su costo. Capturar configuraciones sin credenciales.

### Prompt Codex — apoyo fase 5

> Genera una guía exacta de configuración Azure para el usuario a partir del código real: runtime, comando de inicio, esquema e inicialización SQL, permisos mínimos, TLS, variables de entorno, identidad Blob y comprobaciones. No realices operaciones cloud de pago ni solicites secretos en el chat. Si un servicio no está disponible, explica el bloqueo y las alternativas antes de cambiar el stack.

**Cierre:** servicios creados y configurados, base inicializada y acceso seguro verificado; evidencias reales guardadas.

## Fase 6 — Despliegue

**Por qué ahora:** integrar la aplicación preparada con servicios Azure reales.

1. Revisar git status/diff, ignorar .env y secretos, confirmar cambios. Commit descriptivo y push de rama; revisar y fusionar PR a main.
2. App Service > Centro de implementación > GitHub > DMGB06 > san-gabriel-cloud > main. Preferir OIDC si la cuenta/directorio lo admite. Revisar workflow existente y evitar duplicarlo.
3. Ejecutar compilación y pruebas en pipeline, desplegar artefacto y verificar URL HTTPS, health check, frontend/API, conexión TLS MySQL y operaciones Blob.
4. Comprobar persistencia tras reinicio o redespliegue. Guardar evidencia GitHub Actions y portal.

### Prompt Codex — fase 6

> Valida despliegue en Azure App Service: workflow único, artefacto con frontend compilado y backend, dependencias de producción, comando de inicio, puerto Azure, TLS MySQL, variables, Blob privado, rutas SPA/API, autenticación y persistencia. Usa logs reales y diagnostica errores sin desactivar TLS ni abrir firewall globalmente. Registra URL real, configuración y resultados. No marques despliegue exitoso hasta probar el flujo funcional mediante HTTPS.

**Cierre:** aplicación real accesible en Azure y funcionando con datos persistentes.

## Fase 7 — Pruebas funcionales, seguridad y rendimiento

**Por qué ahora:** evaluar una versión funcional desplegada. Mantener también pruebas durante las fases anteriores.

Casos mínimos propuestos (no cantidad exigida por el profesor): CP01 login válido; CP02 credenciales incorrectas; CP03 registro paciente; CP04 DNI duplicado; CP05 búsqueda; CP06 actualización; CP07 especialidad; CP08 médico; CP09 cita; CP10 conflicto concurrente; CP11 reprogramación; CP12 cancelación; CP13 atención; CP14 historial; CP15 atención duplicada; CP16 roles; CP17 API sin sesión; CP18 acceso a registro ajeno; CP19 carga/recuperación Blob; CP20 acceso anónimo rechazado; CP21 persistencia; CP22 responsive; CP23 respaldo; CP24 restauración; CP25 flujo integral. CP23–24 se completan en fase 8.

Carga controlada sobre sistema propio: 1 usuario virtual 30 s; 5 y 10 usuarios 1 min cada uno; 20 solo si cuotas, costo y resultados anteriores lo permiten. Medir promedio, p95, solicitudes/s y errores. No afirmar escalado automático por el simple hecho de realizar carga.

### Prompt Codex — fase 7

> Actúa como QA senior. Implementa pruebas API/integración y E2E críticos con Playwright o herramienta compatible. Ejecuta casos de esta fase, cubriendo límites, permisos, concurrencia, regresión y errores de conexión. Realiza carga progresiva controlada con k6 o equivalente; mide latencia p95, tasa de errores y recursos. Corrige defectos y repite pruebas. Entrega tests/, docs/TEST_REPORT.md y PERFORMANCE_REPORT.md con comandos, fecha, entorno y resultados aprobados, fallidos, omitidos o pendientes. No inventes métricas. Revisa con otro agente si está disponible.

**Cierre:** pruebas críticas aprobadas o defectos/limitaciones explícitamente registrados, con evidencia reproducible.

## Fase 8 — Respaldo, recuperación, disponibilidad y costos

**Por qué ahora:** demostrar características cloud con datos representativos y consumo observado.

1. Revisar respaldos automáticos MySQL y retención real. Exportar copia lógica (mysqldump u opción compatible) usando secretos de forma segura.
2. Guardar copia en Blob privado `backups`. Recuperarla y restaurar en BD exclusiva de prueba, nunca sobre la original. Comparar conteos y relaciones, verificar integridad y medir tiempo real de restauración.
3. Comprobar persistencia y recuperación del servicio tras reinicio. Documentar disponibilidad observada y limitaciones de una sola instancia. Diferenciar propuestas de escalado/alta disponibilidad para producción de lo implementado.
4. Consultar métricas Azure Monitor y resultados de carga. Proponer índices, paginación, optimización de consultas o planes superiores solo si procede.
5. Cost Management y https://azure.microsoft.com/en-us/pricing/calculator/: estimación y consumo real por App Service, MySQL, Blob y monitoreo. Aclarar que el consumo puede tardar en reflejarse; el presupuesto alerta, no corta el gasto. Planear limpieza de recursos después de la evaluación, con autorización y respaldo.

### Prompt Codex — fase 8

> Implementa scripts reproducibles de exportación MySQL, almacenamiento en Blob privado y restauración en una BD de prueba con guardas contra sobrescribir la original. Usa mecanismos seguros de credenciales. Verifica integridad con conteos y consultas de pacientes, médicos, citas y atenciones; mide tiempo de restauración. Comprueba persistencia tras reinicio/despliegue, analiza métricas y limitaciones de escalabilidad/disponibilidad, documenta costos observados y estimados por separado. No actives opciones costosas sin autorización ni inventes evidencias. Actualiza matriz y reportes.

**Cierre:** respaldo y restauración comprobados, análisis de disponibilidad, escalabilidad y costos, con datos reales.

## Fase 9 — Evidencias y auditoría final

**Por qué ahora:** organizar pruebas auténticas antes de redactar el informe. Capturar evidencia desde fase 0.

Inventario orientativo: EV01 suscripción/saldo; EV02 grupo; EV03 App Service; EV04 MySQL; EV05 tablas; EV06 Blob privado; EV07 firewall/TLS; EV08 variables sin valores; EV09 presupuesto; EV10 pipeline; EV11 URL; EV12 login; EV13 dashboard; EV14 pacientes; EV15 médicos/especialidades; EV16 citas; EV17 atenciones; EV18 historial; EV19 permisos; EV20 pruebas; EV21 rendimiento; EV22 métricas; EV23 respaldo; EV24 restauración; EV25 costos; EV26 responsive. Guardar en `evidence/phase-XX/`; no capturar secretos, datos reales ni evidencia ajena como propia.

### Prompt Codex — fase 9

> Relee el PDF, cruza los diez criterios y requerimientos con código, pruebas y evidencias reales. Actualiza REQUIREMENTS_MATRIX.md y genera docs/FINAL_TECHNICAL_REPORT.md: arquitectura implementada, configuraciones, funcionalidades reutilizadas, cambios propios, modelo de datos, seguridad, pruebas, rendimiento, recuperación, disponibilidad, costos, limitaciones, decisiones, referencias y atribución. Revisa secretos, datos reales y archivos innecesarios. Ejecuta build y pruebas finales. Indica todo lo pendiente y no inventes resultados.

**Cierre:** matriz actualizada, evidencia numerada, reporte técnico listo para redactar y bloqueos identificados.

## Fase 10 — Informe técnico PDF

**Por qué ahora:** redactar con los servicios y resultados efectivamente implementados, no con supuestos.

Pasar a ChatGPT el reporte final de Codex, matriz, arquitectura, evidencias, configuración, pruebas, costos, respaldo/restauración y datos de portada. Estructura propuesta: portada; resumen; introducción; análisis del problema; objetivos y alcance; fundamentos cloud (IaaS/PaaS/SaaS, justificar PaaS); requerimientos; arquitectura; modelo de datos; implementación Azure; seguridad/redes; pruebas; disponibilidad/escalabilidad; respaldo/recuperación; costos; decisiones técnicas; conclusiones; referencias (incluye repositorio y licencia); anexos. No inventar capturas ni resultados. Formato universitario según indicaciones del docente; no hay número de páginas fijado en el PDF.

**Cierre:** PDF legible, verificable, consistente con el sistema y la rúbrica.

## Fase 11 — Diagrama, video y entrega

**Por qué al final:** la explicación debe corresponder a lo desplegado y probado.

1. Diagrama real: usuarios, HTTPS, frontend/API, Azure App Service, MySQL TLS, Blob privado, autenticación, monitoreo y relaciones. Exportar PDF.
2. Video propuesto de 8–10 minutos: problema y objetivos; arquitectura; portal Azure; login y roles; pacientes/médicos/especialidades; cita → atención → historial; Blob; pruebas y métricas; respaldo/restauración; costos; conclusiones y limitaciones. El docente no fija duración en el PDF. Demostrar dominio individual.
3. Entregar: `01_Informe_Tecnico.pdf`, `02_Diagrama_Arquitectura.pdf`, `03_Codigo_y_Configuraciones.zip` (sin secretos ni node_modules), `04_Evidencias/`, `05_Video_Demostrativo.mp4` o enlace si se permite. README con instrucciones reproducibles y atribución original. Confirmar modalidad, fecha y plataforma de entrega con el docente.
4. Revisar los cinco entregables, verificar enlaces y accesibilidad; no desactivar infraestructura necesaria para evaluación sin confirmar que el docente ya terminó de revisarla.

**Cierre:** cinco entregables preparados y comprobados; entrega confirmada por el usuario.

## 5. Instrucciones permanentes para Codex (AGENTS.md)

- Objetivo: resolver el examen con el mínimo alcance suficiente, reutilizando legalmente el repositorio base.
- Arquitectura: React + Express + MySQL; App Service, Azure MySQL y Blob Storage. Priorizar KISS, YAGNI, modularidad y separación de responsabilidades. Evitar cambios masivos y dependencias innecesarias.
- Usar skills de planificación, arquitectura, frontend y QA pertinentes disponibles. Mantener interfaz responsive, legible y consistente; revisar latencia.
- Seguridad: solo datos ficticios; nunca secretos en código, commits, logs ni prompts. Validar entradas y permisos en backend; mantener TLS y menor privilegio. No abrir firewalls globales.
- Calidad: ejecutar pruebas antes y después de cambios, regresiones y build; registrar resultados reales. Revisar concurrencia, errores, rendimiento y accesibilidad. No ocultar pruebas fallidas.
- Git: commits descriptivos, main estable, revisar diffs, conservar licencia e historial; no hacer cambios destructivos ni desplegar recursos de pago sin autorización.
- Documentación: actualizar docs/PLAN.md si cambia una decisión aprobada, docs/PROGRESS.md en cada cierre y REQUIREMENTS_MATRIX.md cuando cambie cobertura; preservar evidencia auténtica y atribución original.
- Antes de cerrar una fase: explicar cambios, archivos, comandos, resultados, problemas pendientes, evidencia y siguiente acción. No avanzar a dependencias bloqueadas. Diferenciar lo implementado, probado y propuesto.

## 6. Plantilla para actualizar progreso

```markdown
Fecha:
Fase y paso:
Estado: pendiente / en curso / bloqueado / completado
Acciones comprobadas:
Commit o versión:
Pruebas y resultados:
Evidencias:
Bloqueos y causa confirmada (o hipótesis):
Decisiones de arquitectura aprobadas:
Siguiente acción concreta:
Responsable:
```

La bitácora debe conservar los resultados anteriores y no transformar una intención, una captura de formulario o un resultado esperado en una implementación confirmada.
