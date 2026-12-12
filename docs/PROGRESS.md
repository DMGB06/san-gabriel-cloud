# Progreso confirmado — 11/12/2026

Fase 0 cerrada a nivel de inventario y disponibilidad; fase 1 es el siguiente paso. Fase 5 adelantada: recursos creados, no integración. Esta bitácora prevalece sobre los estados iniciales de PLAN.md.

- Suscripción Azure for Students activa, Azure CLI 2.94.1 autenticado. Crédito inicial observado: USD 100; saldo actual no comprobado. Presupuesto mensual USD 5 con alertas 50/80/100 %, no es un límite de gasto.
- Regiones autorizadas: chilecentral, brazilsouth, northcentralus, canadacentral, ukwest. Todos los recursos del proyecto están en chilecentral.
- Grupo: rg-sangabriel-dev. `az resource list --resource-group rg-sangabriel-dev --output table` devolvió Succeeded para asp-sangabriel-dev (Microsoft.Web/serverFarms), app-sangabriel-dev (Microsoft.Web/sites), mysql-sangabriel-dev (Microsoft.DBforMySQL/flexibleServers), stsangabrieldev (Microsoft.Storage/storageAccounts).
- App Service Linux Node 22 LTS, plan F1 seleccionado al crear. URL real: consultar `az webapp show -g rg-sangabriel-dev -n app-sangabriel-dev --query defaultHostName -o tsv`. No hay despliegue del código confirmado.
- MySQL: servidor creado; selección económica B1ms y 20 GiB mostraron estimación USD 17.12/mes antes de beneficios en formulario sencillo; verificar configuración final avanzada, beneficio y consumo. Usuario administrador previsto sgadmin: confirmar con portal/CLI sin imprimir secretos. Acceso público restringido, TLS previsto; verificar reglas reales e IPs de salida App Service antes de cambios. Conectividad, esquema y permisos aún no probados.
- Blob: stsangabrieldev, contenedores backups y medical-documents confirmados privados por captura. No hay prueba de escritura/restauración ni permisos de identidad confirmados.
- Windows CMD: Node v26.13.1, npm 11.20.0, Git 2.56.0.windows.4, Codex 0.174.0. MySQL no reconocido; winget 8.0.43 falló 404. NVM no instalado. `where node` mostró C:\Windows\System32\node y C:\Program Files\nodejs\node.exe; comprobar binario real y usar Node 22 aislado si hace falta, no alterar instalación global. Azure CLI funciona.
- Repo destino privado DMGB06/san-gabriel-cloud, main; no se ha confirmado clon local ni importación. Base propuesta saifsanadi26/Hospital-Managemet-and-Appointment-Booking; verificar licencia y autorización académica; no afirmar cobertura funcional sin comprobar.
- Fases 1–4 y 6–11 pendientes; fase 5 parcialmente adelantada. Sin pruebas funcionales ni métricas reales todavía. No crear nuevos recursos sin autorización.

Siguiente acción: auditar e importar repositorio autorizado, revisar runtime y ejecutar flujo local o en ambiente aislado de pruebas; continuar con preparación y despliegue siguiendo AGENTS.md. Registrar cambios y evidencias conforme se produzcan.

## Ejecución de fase 1

- Contexto entregado en `CONTEXTO_CODEX_SAN_GABRIEL/`. El repositorio local está en `main`, sigue `origin/main` y comienza con README y `.gitignore`. Se creó la bitácora canónica en `docs/PROGRESS.md` y se copiaron el plan y las instrucciones a sus rutas previstas.
- La consulta `az resource list` confirmó los cuatro recursos existentes en Chile Central. `az webapp show` confirmó que App Service está en ejecución, exige HTTPS y aún carece de identidad administrada. URL asignada: `https://app-sangabriel-dev-c5fybrcwb7ebhwgb.chilecentral-01.azurewebsites.net`.
- El upstream se descargó en una carpeta temporal para auditoría. GitHub identifica licencia MIT. Se solicitó confirmar el permiso académico antes de integrar código. Las comprobaciones independientes continúan.
- Se añadió `upstream` y se verificó `upstream/main` en `5ecefc1324c19121b2741979ac09bd4971ed1338`. La auditoría encontró elevación de rol en registro público, controles de propiedad pendientes y riesgo de concurrencia en citas. La revisión defensiva y las pruebas pendientes están en `docs/SECURITY_REVIEW.md` y `docs/TEST_REPORT.md`.
- Azure verificó F1 y Node 22 LTS. MySQL B1ms 8.0.21 tiene transporte obligatorio, una IP permitida, retención de siete días y alta disponibilidad desactivada. Storage Standard LRS exige HTTPS y prohíbe acceso anónimo. El HEAD público venció tras 15 s. No se cambió la configuración de Azure.
- Se verificó Node 22.24.0 en una carpeta temporal, con Node 26 global intacto. Se confirmó el cliente MySQL 8.0.46 y el servicio local existente. Una preparación anterior al reinicio inicializó archivos de prueba en el directorio temporal; ese servidor de prueba no está ejecutándose y no se utilizará.
- Documentos preparados: matriz, arquitectura, atribución, revisión de seguridad, informe preliminar, inventario de evidencias y guion. Siguiente paso dependiente: integrar la base después de confirmar su uso académico.
- Se revisaron las dos páginas del PDF oficial y se exportaron `docs/INFORME_PRELIMINAR.pdf` y `docs/DIAGRAMA_PROPUESTO.pdf`. Ambos abrieron y devolvieron texto en todas sus páginas. El PDF oficial y su extracción se mantienen como material local.
- El registro npm respondió a la auditoría de los lockfiles: backend con un hallazgo crítico y ocho altos, frontend con cuatro críticos y 40 altos. Las cifras totales y su alcance se documentaron en `docs/SECURITY_REVIEW.md`. Sigue pendiente corregir los hallazgos aplicables en la versión que se despliegue.
- La consulta de uso del 1 al 11 de diciembre filtrada por grupo devolvió una lista vacía. El consumo real sigue sin confirmar. La estimación histórica de MySQL sigue separada de lo facturado.
- Commit inicial de auditoría: `dd0752f` en `feat/fase-1-auditoria`. La repetición por HTTPS devolvió la bienvenida predeterminada de App Service (HTTP 200) y `/api/health` devolvió HTTP 404. El sitio responde y el despliegue de San Gabriel sigue pendiente.
