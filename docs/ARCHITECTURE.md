# Arquitectura de San Gabriel Cloud

La aplicación adaptada sirve el build React y `/api` desde Express en un mismo origen. Se verificó con Node 22 y MySQL 8 locales. El diagrama muestra el destino Azure de ese artefacto.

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

Azure App Service aloja el paquete y sirve la página de San Gabriel por HTTPS. Usa Node 22 y una identidad administrada de sistema con acceso al contenedor `medical-documents`. El usuario `sg_runtime` negoció TLS con MySQL Azure. El operador de respaldo tiene acceso limitado a `backups` y comprobó la recuperación de una copia de la base inicial con SHA-256 idéntico. El estado actualizado del flujo público se registra en [TEST_REPORT.md](TEST_REPORT.md).

## Modelo y permisos

Usuarios se vinculan a perfiles de paciente o médico. El perfil de médico referencia una especialidad. La cita vincula paciente y médico. Sus índices únicos reservan un turno activo por cada uno. La atención referencia una cita única y se guarda junto con el cambio de estado de esa cita en una transacción. La API autoriza citas por propietario o asignación y restringe historia clínica al paciente o médico correspondiente.

## Decisiones de diseño

- Servir React y Express desde un único App Service reduce los puntos de despliegue y permite una API de mismo origen.
- MySQL conserva datos relacionales y permite aplicar integridad y restricciones a reservas y atenciones. El usuario de ejecución tendrá permisos limitados al esquema de la aplicación.
- Blob conserva archivos y respaldos en contenedores privados. Se verificará si App Service admite identidad administrada y se limitará el rol al contenedor pertinente.
- La continuidad inicial depende de respaldos y recuperación verificada. El escalado horizontal requiere un plan compatible y revisar las sesiones, los límites de acceso y el pool de conexiones.
