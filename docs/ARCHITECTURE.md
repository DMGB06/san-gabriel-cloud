# Arquitectura de San Gabriel Cloud

El código candidato tiene frontend React con Create React App, API Express y un pool MySQL. La UI apunta a localhost y Express sirve JSON. La adaptación prevé servir la compilación React y `/api` desde el mismo origen.

```mermaid
flowchart LR
    U["Personal y pacientes ficticios"] -->|HTTPS| APP["Azure App Service · Node 22<br/>React estático y Express /api"]
    APP -->|MySQL por TLS| DB["Azure Database for MySQL<br/>Pacientes, citas y atenciones"]
    APP -->|HTTPS e identidad administrada| BLOBS["Azure Blob Storage<br/>medical-documents privado"]
    DB -.->|Copia lógica de prueba| BACKUP["Blob privado · backups"]
    APP -.-> MON["Azure Monitor"]
    DB -.-> MON
    COST["Cost Management · presupuesto USD 5"] -.-> APP
    COST -.-> DB
```

## Estado comprobado

Los cuatro recursos existen en Chile Central. App Service está en ejecución y exige HTTPS. MySQL 8.0.21 está listo con SKU B1ms, alta disponibilidad desactivada, siete días de retención y transporte seguro obligatorio. La red pública de MySQL tiene una IP permitida. La cuenta Storage es Standard LRS, requiere HTTPS y TLS 1.2, y bloquea el acceso anónimo.

La aplicación aún requiere despliegue. Las conexiones a MySQL y Blob, la identidad administrada y la recuperación lógica están pendientes de prueba. La identidad de App Service estaba vacía durante la consulta.

## Decisiones de diseño

- Servir React y Express desde un único App Service reduce los puntos de despliegue y permite una API de mismo origen.
- MySQL conserva datos relacionales y permite aplicar integridad y restricciones a reservas y atenciones. El usuario de ejecución tendrá permisos limitados al esquema de la aplicación.
- Blob conserva archivos y respaldos en contenedores privados. Se verificará si App Service admite identidad administrada y se limitará el rol al contenedor pertinente.
- La continuidad inicial depende de respaldos y recuperación verificada. El escalado horizontal requiere un plan compatible y revisar las sesiones, los límites de acceso y el pool de conexiones.
