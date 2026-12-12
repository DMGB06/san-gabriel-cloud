# Revisión defensiva de la base

La lectura estática de `5ecefc1` produjo los hallazgos iniciales de la tabla. La adaptación verificó localmente el rol público, permisos por registro, permisos de historias, manejo de duplicados y concurrencia.

| Severidad | Hallazgo | Disposición para despliegue |
|---|---|---|
| Crítica | El registro público persiste directamente el rol solicitado, incluido el rol administrador del esquema. | Limitar el autorregistro al rol paciente y aprovisionar cuentas de personal mediante un flujo autenticado. Crear cuenta y perfil en una sola transacción. |
| Alta | Rutas de citas por ID con controles de objeto parciales. | Limitar lectura y escritura al paciente propietario, médico asignado o personal autorizado según operación. |
| Alta | Creación de historial valida que existan paciente y cita, pero debe garantizar relación con el médico y paciente. Las rutas de detalle y escritura requieren comprobaciones de propiedad. | Vincular atención a cita asignada y hacer cumplir el permiso en lectura y escritura. |
| Alta | Actualización de médico admite el rol médico en la ruta por ID. | Autorizar solo propietario o administrador. El alta profesional queda en manos de administración. |
| Alta | La reserva comprueba disponibilidad antes de insertar. | Aplicar invariante de plaza activa única y traducir conflictos a HTTP 409. |
| Alta | El pool no configura transporte TLS y la URL de la UI apunta a localhost. | TLS autenticado para Azure, usuario de BD de privilegios mínimos y API relativa. |
| Media | CORS general, trazas del servidor y acceso con JWT almacenado en navegador. | Usar mismo origen, log seguro, validar algoritmo, expiración y sesión, reducir exposición del token y limitar login. |
| Media | SMTP depende de configuración externa y los scripts SQL duplicados declaran su propio esquema. | Desactivar SMTP para la demo y adoptar un esquema explícito, revisado y aislado. |

Los manifiestos contienen dos lockfiles destinados a proyectos distintos. La metadata del backend declara ISC mientras el repositorio tiene LICENSE MIT. Se conservará el aviso MIT de la raíz y se registrará la inconsistencia.

`npm audit --omit=dev` reportó 10 hallazgos en backend, incluido uno crítico y ocho altos. En frontend reportó 101, incluidos cuatro críticos y 40 altos. El frontend declara herramientas de compilación como dependencias normales. Hace falta revisar la exposición de los paquetes en el artefacto servido y mitigar los hallazgos aplicables. La auditoría se ejecutó contra los lockfiles originales en una carpeta temporal y no cambió sus versiones.

Certificados, secretos y credenciales se manejan fuera de Git.

## Verificación de las correcciones

- Protecciones funcionales localmente verificadas mediante la suite HTTP. Las contraseñas usan bcrypt y la API exige una sesión firmada de dos horas. El navegador conserva el token en almacenamiento de sesión.
- El backend de producción reportó cero hallazgos tras el cambio de dependencias. La copia de despliegue excluye dependencias de desarrollo y sirve únicamente la salida compilada del frontend. CRA permanece como herramienta de desarrollo con hallazgos de cadena de compilación pendientes de revisión.
- El usuario de runtime previsto tiene SELECT, INSERT y UPDATE sobre su esquema y transporte TLS. La autorización del Blob se limita al contenedor de documentos mediante identidad administrada. Los accesos Azure requieren comprobación posterior al despliegue.
