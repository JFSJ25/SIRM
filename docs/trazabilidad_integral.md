# Matriz de trazabilidad integral (E-10)

Une cada requisito con la necesidad de la que sale, su historia y caso de uso, su diseño, el código que lo implementa y la prueba que lo comprueba.

Problema → Interesado → Necesidad → Requisito → Historia / Caso de uso → Diseño → Plataforma → Implementación → Prueba → Evidencia

**Dónde está cada cosa**

| Columna | Documento |
|---|---|
| Necesidad | [fuentes_requisitos.md](fuentes_requisitos.md). Enlaces confirmados el 20-dic-2026 |
| Requisito | [srs_29148.md](srs_29148.md), con su criterio de aceptación |
| HU / Caso de uso | [historias_usuario.md](historias_usuario.md) y [casos_uso.md](casos_uso.md) |
| Diseño / UML | [diseno.md](diseno.md): DC es un diagrama de clases y DS, uno de secuencia |
| Prueba | [pruebas.md](pruebas.md). Sin CP, la prueba automática nombra el requisito |

**Cómo leer "Módulo implementado"**
- Las rutas son de `api-web` y, si la plataforma incluye Móvil, también de `api-mobile`.
- Los archivos `.js` están en `backend/<api>/src`, y los `.ts`, en `frontend/web` (web) o `frontend/mobile` (app).
- Los nombres que empiezan por `fn_`, `sp_` y `v_` están en `backend/schemas/schema.sql`.

**Estado:** Cumple quiere decir implementado y con evidencia.

## Requisitos funcionales

| Necesidad | Requisito | HU/Caso de uso | Diseño/UML | Plataforma | Módulo implementado | Prueba | Estado |
|---|---|---|---|---|---|---|---|
| NEC-01, NEC-11 | RF-01 Registro | HU-01 / CU-01 | DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `POST /api/auth/registro`; `auth.service.js › registrarClienteService`; `contrasenas.js › revisarContrasena`; web y app `sign-up-page.ts` | CP-29, CP-30; `api.test.js`, `api-mobile/api.test.js`, `contrasenas.test.js` | Cumple |
| NEC-01, NEC-11 | RF-02 Correo repetido | HU-01 / CU-01 | DC-01, DC-02a, DC-02d | Web y Móvil | Índice `usuarios_correo_lower_unique`; `usuarios.repository.js › crearUsuarioRepository`; `errores.js › responderError` | CP-26; `api.test.js`, `api-mobile/api.test.js` | Cumple |
| NEC-01, NEC-11 | RF-03 Iniciar y cerrar sesión | HU-02 / CU-02 | DS-06, DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `POST /api/auth/ingresar`, `GET /api/auth/yo`; `auth.service.js › ingresarService`; web y app `sign-in-page.ts`, `auth.service.ts`, `auth.interceptor.ts` | CP-31; `api.test.js`, `api-mobile/api.test.js`, `auth.service.spec.ts` | Cumple |
| NEC-11 | RF-04 Acceso por rol | HU-02 / CU-02 | DS-06, DC-02a, DC-02b, DC-02c, DC-02d, DC-03a, DC-03b, DC-03c, DC-04 | Web y Móvil | `autenticar.js › autenticar`; `autorizar.js › autorizar`; web `customer.guard.ts`, `staff.guard.ts`, `admin.guard.ts`; app `customer.guard.ts` | CP-15, CP-16, CP-17; `api.test.js`, `api-mobile/api.test.js`, `admin.test.js`, `reportes.test.js` | Cumple |
| NEC-11 | RF-05 Ver y editar el perfil | HU-03 / CU-10 | DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `GET` y `PUT /api/perfil`; `perfil.service.js › editarPerfilService`; web y app `profile-page.ts` | `api.test.js`, `api-mobile/api.test.js`, `mobile/profile-page.spec.ts` | Cumple |
| NEC-11 | RF-06 Cambiar la contraseña | HU-03 / CU-10 | DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `PUT /api/perfil/contrasena`; `perfil.service.js › cambiarContrasenaService`; web y app `profile-page.ts` | `api.test.js`, `api-mobile/api.test.js`, `mobile/profile-page.spec.ts`, `contrasenas.test.js` | Cumple |
| NEC-11 | RF-07 Eliminar la cuenta | HU-03 / CU-10 | DC-01, DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `DELETE /api/perfil`; `perfil.service.js › eliminarCuentaService`; `sp_eliminar_cuenta`; web y app `profile-page.ts` | `eliminar_cuenta.test.js`, `api.test.js`, `api-mobile/api.test.js`, `mobile/profile-page.spec.ts` | Cumple |
| NEC-02 | RF-08 Buscar horarios | HU-04 / CU-03 | DS-07, DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `GET /api/disponibilidad`; `disponibilidad.service.js › consultarDisponibilidadService`; `fn_horarios_disponibles`; web y app `availability-form.ts` | CP-02, CP-06, CP-07, CP-46; `disponibilidad.test.js`, `coexistencia.test.js` | Cumple |
| NEC-02, NEC-10 | RF-09 Reglas de disponibilidad | HU-04 / CU-03 | DS-07, DC-01 | Web y Móvil | `fn_horarios_disponibles`, `fn_motivo_no_reservable`, `fn_mesas_libres` | CP-02, CP-06, CP-07, CP-22, CP-42, CP-43; `disponibilidad.test.js`, `admin.test.js` | Cumple |
| NEC-02 | RF-10 Cada 30 minutos | HU-04 / CU-03 | DS-07 | Web y Móvil | `fn_horarios_disponibles`; parámetro `intervalo_horarios_minutos` | CP-32; `disponibilidad.test.js` | Cumple |
| NEC-02 | RF-11 Avisar si hay en la otra zona | HU-05 / CU-03 | DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `disponibilidad.service.js › consultarDisponibilidadService` (campo `otra_zona`); web y app `availability-form.ts` | CP-02; `disponibilidad.test.js` | Cumple |
| NEC-02 | RF-12 No ofrecer fechas que no valen | HU-04 / CU-03 | DS-07, DC-03a, DC-04 | Web y Móvil | `fn_motivo_no_reservable`; web y app `availability-form.ts` | CP-05, CP-08, CP-09, CP-22; `disponibilidad.test.js`, `admin.test.js` | Cumple |
| NEC-02 | RF-13 Más de 10 personas | HU-05 / CU-03 | DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `fn_motivo_no_reservable`; web y app `availability-form.ts` | CP-04; `crear_reserva.test.js`, `personal.test.js` | Cumple |
| NEC-01 | RF-14 Crear una reserva | HU-06 / CU-04 | DS-01, DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `POST /api/reservas`; `reservas.service.js › crearReservaService`; `sp_crear_reserva_cliente`; web y app `reservation-page.ts` | CP-01; `crear_reserva.test.js` | Cumple |
| NEC-10 | RF-15 Mesa de menor capacidad suficiente | HU-06 / CU-04 | DS-01, DS-03 | Web y Móvil | `fn_crear_reserva_interna`, `fn_mesas_libres`; trigger `reservas_validar_capacidad` | CP-01, CP-10; `crear_reserva.test.js` | Cumple |
| NEC-03 | RF-16 Nace confirmada y con código único | HU-06 / CU-04 | DS-01 | Web y Móvil | `sp_crear_reserva_cliente`, `fn_generar_codigo_reserva` | CP-01; `crear_reserva.test.js` | Cumple |
| NEC-03 | RF-17 Pantalla de confirmación | HU-06 / CU-04 | DS-01, DC-03a, DC-04 | Web y Móvil | web `reservation-confirmation.ts`; app `reservation-summary.ts` | CP-33; `reservation-page.spec.ts`, `mobile/reservation-page.spec.ts` | Cumple |
| NEC-04 | RF-18 Próximas e historial | HU-08 / CU-05 | DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `GET /api/reservas/mias`; `fn_reservas_usuario`; web y app `my-reservations-page.ts` | CP-34; `my-reservations-page.spec.ts`, `mobile/my-reservations-page.spec.ts` | Cumple |
| NEC-04 | RF-19 Detalle | HU-08 / CU-05 | DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `GET /api/reservas/:codigo`; `reservas.service.js › buscarReservaService`; web y app `reservation-detail-page.ts` | CP-15, CP-35; `api.test.js`, `api-mobile/api.test.js`, `mobile/reservations.service.spec.ts` | Cumple |
| NEC-04 | RF-20 Modificar | HU-09 / CU-06 | DS-04, DC-03a, DC-04 | Web y Móvil | `PUT /api/reservas/:codigo`; `reservas.service.js › modificarReservaService`; `sp_modificar_reserva`; web y app `edit-reservation-page.ts` | CP-12; `modificar_cancelar.test.js` | Cumple |
| NEC-04 | RF-21 Cancelar hasta 2 h antes | HU-10 / CU-07 | DS-04, DC-03a, DC-04 | Web y Móvil | `PATCH /api/reservas/:codigo/cancelar`; `reservas.service.js › cancelarReservaService`; `sp_cancelar_reserva`; web `my-reservations-page.ts`; app `my-reservations-page.ts`, `reservation-detail-page.ts` | CP-11; `modificar_cancelar.test.js` | Cumple |
| NEC-10 | RF-22 Sin reservas propias solapadas | HU-07 / CU-04 | DS-01 | Web y Móvil | `fn_validar_cliente_reserva` | `crear_reserva.test.js` | Cumple |
| NEC-10 | RF-23 Máximo 3 activas | HU-07 / CU-04 | DS-01 | Web y Móvil | `fn_validar_cliente_reserva`; parámetro `maximo_reservas_activas_cliente` | CP-14; `crear_reserva.test.js`, `coexistencia.test.js` | Cumple |
| NEC-03 | RF-24 Mensaje al crear, modificar o cancelar | HU-11 / CU-04, CU-06, CU-07 | DS-01, DS-04, DC-03a, DC-04 | Web y Móvil | web y app `reservation-page.ts`, `edit-reservation-page.ts`, `my-reservations-page.ts`, `api-error.ts` | CP-33; `reservation-page.spec.ts`, `mobile/reservation-page.spec.ts` | Cumple |
| NEC-03 | RF-25 Notificación en la aplicación | HU-11 / CU-04, CU-06, CU-07, CU-14 | DS-01, DS-04, DS-05 | Web y Móvil | `fn_notificar_reserva` | CP-18, CP-36; `personal.test.js`, `api.test.js`, `mobile/notifications-page.spec.ts` | Cumple |
| NEC-03 | RF-26 Centro de notificaciones | HU-11 / CU-08 | DC-02a, DC-02d, DC-03a, DC-04 | Web y Móvil | `GET /api/notificaciones`, `PATCH /api/notificaciones/:id/leida`; `notificaciones.service.js › marcarLeidaService`; web y app `notifications-page.ts` | CP-36; `api.test.js`, `mobile/notifications-page.spec.ts` | Cumple |
| NEC-03 | RF-27 Correo al crear | HU-12 / CU-04, CU-11 | DS-02 | Compartido/Backend (correo simulado) | `correos.tarea.js › iniciarTareaCorreos`; `correos.service.js › procesarCorreosService`; `fn_notificar_reserva` | CP-23; `correos.test.js` | Cumple |
| NEC-03 | RF-28 Correo al modificar o cancelar | HU-12 / CU-06, CU-07, CU-11 | DS-02 | Compartido/Backend (correo simulado) | `correos.service.js › procesarCorreosService`; `fn_notificar_reserva` | CP-23; `correos.test.js` | Cumple |
| NEC-03 | RF-29 Recordatorio con enlace | HU-13 / CU-09, CU-11 | DS-02, DC-03a | Web y Compartido/Backend (correo simulado) | `POST /api/recordatorios/responder`; `recordatorios.service.js › crearTokenRecordatorio`; `fn_encolar_recordatorios`; web `reminder-page.ts` | CP-24; `correos.test.js` | Cumple |
| NEC-03 | RF-30 Registro de envíos y reintentos | HU-12 / CU-11 | DS-02 | Compartido/Backend | `correos.repository.js › marcarCorreoFallidoRepository`; tabla `notificaciones` | CP-23; `correos.test.js` | Cumple |
| NEC-05 | RF-31 Reservas del día | HU-14 / CU-12 | DC-02b, DC-03b | Web | `GET /api/personal/reservas`; `fn_listar_reservas`; web `staff-reservations-page.ts` | CP-37; `personal.test.js` | Cumple |
| NEC-06 | RF-32 Reserva telefónica o presencial | HU-15 / CU-13 | DS-05, DC-03b | Web | `POST /api/personal/reservas`; `personal.service.js › crearReservaPersonalService`; `sp_crear_reserva_personal`; web `new-reservation-page.ts` | CP-04, CP-18; `crear_reserva.test.js`, `personal.test.js` | Cumple |
| NEC-06 | RF-33 Confirmar | HU-16 / CU-14 | DS-05, DC-03b | Web | `PATCH /api/personal/reservas/:codigo/estado`; `personal.service.js › cambiarEstadoService`; `sp_actualizar_estado_reserva`; web `staff-reservation-card.ts` | CP-38; `personal.test.js`, `estados.test.js` | Cumple |
| NEC-06 | RF-34 Modificar o cancelar con motivo | HU-17 / CU-15 | DS-04, DC-02b, DC-03b | Web | `PUT /api/personal/reservas/:codigo`; `sp_modificar_reserva`, `sp_cancelar_reserva`; web `staff-edit-reservation-page.ts`, `staff-reservation-card.ts` | CP-11, CP-39; `modificar_cancelar.test.js`, `personal.test.js` | Cumple |
| NEC-07 | RF-35 Registrar la llegada | HU-16 / CU-14 | DS-05, DC-03b | Web | `PATCH /api/personal/reservas/:codigo/estado`; `personal.service.js › cambiarEstadoService`; `sp_actualizar_estado_reserva`; web `staff-reservation-card.ts` | CP-38; `personal.test.js`, `estados.test.js` | Cumple |
| NEC-07 | RF-36 No asistió y correcciones | HU-16 / CU-14 | DS-05, DC-03b | Web | `PATCH /api/personal/reservas/:codigo/estado`; `personal.service.js › cambiarEstadoService`; `sp_actualizar_estado_reserva`; web `staff-reservation-card.ts` | CP-19; `personal.test.js`, `estados.test.js` | Cumple |
| NEC-07, NEC-10 | RF-37 Cambiar de mesa | HU-18 / CU-16 | DC-02b, DC-03b | Web | `PATCH /api/personal/reservas/:codigo/mesa`; `sp_reasignar_mesa`; web `staff-reservation-card.ts` | CP-28; `admin.test.js` | Cumple |
| NEC-07 | RF-38 Alerta de inasistencias | HU-19 / CU-17 | DC-02b, DC-03b | Web | `GET /api/personal/alertas-inasistencia`; `fn_alertas_inasistencia`; web `staff-reservations-page.ts` | CP-20; `personal.test.js` | Cumple |
| NEC-05 | RF-39 Filtros | HU-14 / CU-12 | DC-02b, DC-03b | Web | `GET /api/personal/reservas`; `fn_listar_reservas`; web `staff-reservations-page.ts` | CP-40; `personal.test.js` | Cumple |
| NEC-05 | RF-40 Resumen del día | HU-14 / CU-12 | DC-02b, DC-03b | Web | `GET /api/personal/resumen-dia`; `v_resumen_diario`; web `staff-reservations-page.ts`, `admin-overview-page.ts` | CP-37; `personal.test.js` | Cumple |
| NEC-05 | RF-41 Cuadrícula de mesas | HU-20 / CU-18 | DC-02b, DC-03b | Web | `GET /api/personal/cuadricula`; `fn_cuadricula_mesas`; web `table-grid-page.ts` | `administracion.test.js`, `reportes.test.js`, `table-grid-page.spec.ts` | Cumple |
| NEC-10 | RF-60 Aviso de reservas en mesas fuera de servicio | HU-19 / CU-17 | DC-02b, DC-03b, DC-03c | Web | `GET /api/personal/reservas-por-reubicar`; `fn_reservas_por_reubicar`; web `staff-reservations-page.ts`, `admin-overview-page.ts` | CP-28; `admin.test.js` | Cumple |
| NEC-08 | RF-42 Crear, editar y listar mesas | HU-21 / CU-19 | DC-02c, DC-03c | Web | `/api/admin/mesas`; `mesas.service.js › crearMesaService`; `sp_editar_mesa`; web `admin-tables-page.ts` | CP-41; `admin.test.js` | Cumple |
| NEC-08 | RF-43 Activar y desactivar mesas | HU-21 / CU-19 | DC-02c, DC-03c | Web | `PATCH /api/admin/mesas/:id/estado`; `mesas.service.js › cambiarEstadoMesaService`; `fn_mesas_libres`; web `admin-tables-page.ts` | CP-21; `admin.test.js` | Cumple |
| NEC-08, NEC-10 | RF-44 No eliminar una mesa con reservas | HU-21 / CU-19 | DC-01, DC-02c | Web | `DELETE /api/admin/mesas/:id`; llave foránea `RESTRICT`; `errores.js › esErrorDeRelacion` | CP-21; `admin.test.js` | Cumple |
| NEC-08, NEC-10 | RF-45 Advertir las reservas afectadas | HU-21, HU-23 / CU-19, CU-21 | DC-02c, DC-03c | Web | `errores.js › advertirReservas`; `fn_reservas_futuras_mesa`; web `reservations-warning.ts` | CP-21; `admin.test.js` | Cumple |
| NEC-08 | RF-46 Horario por día | HU-22 / CU-20 | DS-07, DC-02c, DC-03c | Web | `/api/admin/horarios`; `horarios.service.js › editarHorariosService`; web `admin-settings-page.ts` | CP-42; `admin.test.js` | Cumple |
| NEC-08 | RF-47 Turnos | HU-22 / CU-20 | DS-07, DC-02c, DC-03c | Web | `/api/admin/turnos`; `horarios.service.js › editarTurnoService`; web `admin-settings-page.ts` | CP-43; `admin.test.js` | Cumple |
| NEC-08 | RF-48 Parámetros | HU-22 / CU-20 | DS-07, DC-02c, DC-03c | Web | `/api/admin/configuracion`; `configuracion.service.js › editarConfiguracionService`; web `admin-settings-page.ts` | CP-43; `admin.test.js` | Cumple |
| NEC-08 | RF-49 Fechas cerradas | HU-23 / CU-21 | DC-02c, DC-03c | Web | `/api/admin/fechas-cerradas`; `bloqueos.service.js › crearFechaCerradaService`; web `admin-closures-page.ts` | `admin.test.js` | Cumple |
| NEC-08 | RF-50 Bloqueos | HU-23 / CU-21 | DC-02c, DC-03c | Web | `/api/admin/bloqueos`; `bloqueos.service.js › crearBloqueoService`; web `admin-closures-page.ts` | CP-22; `admin.test.js` | Cumple |
| NEC-08, NEC-11 | RF-51 Cuentas del personal | HU-24 / CU-22 | DC-02c, DC-03c | Web | `/api/admin/personal`; `cuentas.service.js › crearPersonalService`; web `admin-staff-page.ts` | `admin.test.js` | Cumple |
| NEC-07, NEC-11 | RF-52 Desactivar y reactivar clientes | HU-24 / CU-22 | DC-02c, DC-03c | Web | `PATCH /api/admin/usuarios/:id/estado`; `cuentas.service.js › cambiarEstadoCuentaService`; web `admin-customers-page.ts` | `admin.test.js`, `api.test.js` | Cumple |
| NEC-11 | RF-59 Restablecer una contraseña | HU-25 / CU-23 | DC-02c, DC-03c | Web | `PATCH /api/admin/usuarios/:id/contrasena`; `cuentas.service.js › restablecerContrasenaService`; `correos.service.js › enviarContrasenaService`; web `password-notice.ts` | `admin.test.js`, `password-notice.spec.ts`, `admin-customers-page.spec.ts`, `admin-staff-page.spec.ts` | Cumple |
| NEC-09 | RF-53 Reservas por día y semana | HU-26 / CU-24 | DC-02c, DC-03c | Web | `GET /api/admin/reportes/:tipo`; `fn_reporte_reservas`; web `admin-reports-page.ts` | `reportes.test.js`, `esquema.test.js` | Cumple |
| NEC-09 | RF-54 Ocupación y horas pico | HU-26 / CU-24 | DC-02c, DC-03c | Web | `GET /api/admin/reportes/:tipo`; `fn_reporte_ocupacion`; web `admin-reports-page.ts` | `reportes.test.js`, `administracion.test.js` | Cumple |
| NEC-09 | RF-55 Cancelaciones e inasistencias | HU-26 / CU-24 | DC-02c, DC-03c | Web | `GET /api/admin/reportes/:tipo`; `fn_reporte_cancelaciones`; web `admin-reports-page.ts` | `reportes.test.js` | Cumple |
| NEC-09 | RF-56 CSV | HU-26 / CU-24 | DC-02c, DC-03c | Web | `GET /api/admin/reportes/:tipo/csv`; `reportes.service.js › convertirACsv`; web `admin-reports-page.ts` | `reportes.test.js` | Cumple |
| NEC-12 | RF-57 Auditar cada acción | HU-27 / CU-25 | DS-01, DS-04, DS-05 | Web y Móvil | `fn_auditar_reserva`; trigger `auditoria_solo_insercion` | CP-25, CP-44; `reportes.test.js`, `triggers.test.js` | Cumple |
| NEC-12 | RF-58 Consultar la auditoría | HU-27 / CU-25 | DC-02c, DC-03c | Web | `GET /api/admin/auditoria`; `reportes.service.js › obtenerAuditoriaService`; `v_auditoria_detalle`; web `admin-audit-page.ts` | CP-16, CP-25; `admin.test.js`, `reportes.test.js` | Cumple |
| — (CAM-19) | RF-61 Páginas informativas del restaurante | HU-28 / CU-26 | — | Web y Móvil | web `menu-page.ts`, `events-page.ts`, `about-page.ts`, `contact-page.ts`, `policies-page.ts`, `faq-page.ts`; app `menu-page.ts`, `events-page.ts`, `about-page.ts` | CP-48; `menu-page.spec.ts`, `mobile/menu-page.spec.ts`, `place-photos.spec.ts` | Cumple |

## Requisitos no funcionales de prioridad M

"Transversal" quiere decir que afecta a todo el sistema y no a una historia concreta.

| Necesidad | Requisito | HU/Caso de uso | Diseño/UML | Plataforma | Módulo implementado | Prueba | Estado |
|---|---|---|---|---|---|---|---|
| NEC-11 | RNF-01 Contraseñas con hash y no predecibles | HU-01 / CU-01 | DC-02a, DC-02d | Web, Móvil y Backend | `contrasenas.js`, `contrasenas-bloqueadas.js` de las dos API | CP-29, CP-30; `api.test.js`, `api-mobile/api.test.js`, `contrasenas.test.js` | Cumple |
| NEC-11 | RNF-02 Solo SQL con parámetros | Transversal | DC-02a, DC-02b, DC-02c, DC-02d | Web, Móvil y Backend | `repositories/` de las dos API | Revisión de los repositorios | Cumple |
| NEC-10 | RNF-03 Validación en el cliente y en el servidor | HU-01, HU-06 / CU-01, CU-04 | DC-02a, DC-02d | Web, Móvil y Backend | `validaciones.js`; `password-rules.ts`; `CHECK` de `schema.sql` | CP-26, CP-30; `api.test.js`, `api-mobile/api.test.js`, `contrasenas.test.js` | Cumple |
| NEC-11 | RNF-04 Rol y propiedad en cada ruta | HU-02 / CU-02 | DS-06 | Web, Móvil y Backend | `autenticar.js`, `autorizar.js`; `fn_buscar_reserva` | CP-15, CP-16, CP-17; `api.test.js`, `api-mobile/api.test.js`, `admin.test.js`, `reportes.test.js` | Cumple |
| NEC-11 | RNF-06 Cada rol ve lo suyo; errores sin detalles | HU-02 / CU-02 | DC-02a, DC-02b, DC-02c, DC-02d | Web, Móvil y Backend | `errores.js › responderError`; `personal.repository.js › buscarClientesRepository` | CP-15, CP-16, CP-17; `api.test.js`, `api-mobile/api.test.js`, `admin.test.js`, `reportes.test.js` | Cumple |
| NEC-10 | RNF-07 Cero reservas solapadas | HU-06 / CU-04 | DS-03 | Web, Móvil y Backend | Restricción `reservas_mesa_sin_solapamiento`; `fn_crear_reserva_interna` | CP-03, CP-13; `crear_reserva.test.js`, `coexistencia.test.js`, `concurrencia.test.js` | Cumple |
| NEC-10 | RNF-08 Operaciones atómicas | HU-06, HU-09 / CU-04, CU-06 | DS-01, DS-03, DS-04 | Web, Móvil y Backend | Rutinas `sp_` de `schema.sql` | CP-12, CP-13; `modificar_cancelar.test.js`, `coexistencia.test.js`, `concurrencia.test.js` | Cumple |
| — (Plan) | RNF-10 Respaldo y restauración | Transversal | — | Web, Móvil y Backend | `respaldo.md` | `docs/respaldo.md`, restauración probada | Cumple |
| NEC-01 | RNF-11 Reservar en 4 pasos o menos | HU-06 / CU-04 | DC-03a, DC-04 | Web y Móvil | web y app `reservation-page.ts` | CP-33; `reservation-page.spec.ts`, `mobile/reservation-page.spec.ts` | Cumple |
| NEC-01, NEC-05 | RNF-14 Web adaptada a tablet y celular | HU-14 / CU-12 | DC-03a, DC-03b, DC-03c | Web | web `styles.css` y plantillas | `docs/revision_web.md`, a 375, 820 y 1366 px | Cumple |
| NEC-01 | RNF-15 Mensajes de error claros | Transversal | DS-01, DS-04 | Web, Móvil y Backend | `RAISE EXCEPTION` de `schema.sql`; `errores.js`; `api-error.ts` | CP-04, CP-26, CP-47; `crear_reserva.test.js`, `personal.test.js`, `api.test.js`, `api-mobile/api.test.js` | Cumple |
| NEC-08 | RNF-17 Parámetros sin tocar código | HU-22 / CU-20 | DS-07 | Web, Móvil y Backend | Tablas `configuracion`, `horarios_atencion`, `turnos_ingreso` | CP-42, CP-43; `admin.test.js` | Cumple |
| — (Plan) | RNF-18 Arquitectura por capas | Transversal | DC-02a, DC-02b, DC-02c, DC-02d | Web, Móvil y Backend | `src/` de las dos API | Lista de chequeo en `trazabilidad_iso9126.md` | Cumple |
| NEC-10 | RNF-19 Pruebas automáticas | Transversal | — | Web, Móvil y Backend | `backend/schemas/pruebas`; `test/` de las dos API | CP-01 a CP-47; las cinco suites | Cumple |
| — (Plan) | RNF-22 Instalación documentada | Transversal | — | Web, Móvil y Backend | `README.md`, `schema.sql`, `.env.example` | `docs/mediciones.md`, instalación desde cero | Cumple |
| NEC-01, NEC-10 | RNF-23 Web y app a la vez sobre la misma base | HU-04, HU-06 / CU-03, CU-04 | DS-03 | Web, Móvil y Backend | Rutinas de `schema.sql`, comunes a las dos API | CP-13, CP-46; `coexistencia.test.js`, `concurrencia.test.js` | Cumple |
| — (Plan) | RNF-24 Control de versiones y migraciones | Transversal | — | Web, Móvil y Backend | `backend/schemas/migraciones`; historial de Git | Historial de Git y 23 migraciones | Cumple |
| — (Plan) | RNF-25 Todos los RF de prioridad M con prueba | Transversal | — | Web, Móvil y Backend | `trazabilidad_iso9126.md`, `trazabilidad_integral.md` | Esta matriz | Cumple |
| — (Plan) | RNF-26 Comunicación por HTTP y JSON | Transversal | DC-02a, DC-02b, DC-02c, DC-02d | Web, Móvil y Backend | `routes/` de las dos API; app `api.ts` | CP-46; `coexistencia.test.js` | Cumple |
| NEC-11 | RNF-27 Protección de datos personales | HU-03 / CU-10 | DC-01 | Web, Móvil y Backend | `sp_eliminar_cuenta`; `personal.repository.js`; `datos_prueba.sql` | CP-15; `api.test.js`, `api-mobile/api.test.js` | Cumple |
| NEC-10, NEC-12 | RNF-28 Integridad garantizada por la base | Transversal | DC-01, DS-03 | Web, Móvil y Backend | Llaves, `CHECK`, exclusión y triggers de `schema.sql` | CP-13, CP-44; `coexistencia.test.js`, `concurrencia.test.js`, `triggers.test.js` | Cumple |
| — (Plan) | RNF-33 Las pruebas pasan al cerrar cada bloque | Transversal | — | Web, Móvil y Backend | Las cinco suites | Las cinco suites: 293 pruebas sin fallos | Cumple |
| — (Plan) | RNF-34 Convenciones de código | Transversal | DC-02a, DC-02b, DC-02c, DC-02d | Web, Móvil y Backend | `src/` de las dos API | Lista de chequeo en `trazabilidad_iso9126.md` | Cumple |
| NEC-01 | RNF-35 La app puede reemplazar a la web | HU-06 a HU-10 / CU-04 a CU-07 | DC-03a, DC-04 | Web y Móvil | Las mismas rutas del cliente en las dos API | CP-46; `coexistencia.test.js` | Cumple |
| — (Plan) | RNF-36 Tecnologías estándar y gratuitas | Transversal | — | Web, Móvil y Backend | `README.md` | Revisión del `README.md` | Cumple |

## Conteos

| Requisitos funcionales | Cantidad |
|---|---|
| Total | 61 |
| Prioridad Debe / Debería / Podría | 33 / 22 / 6 |
| Estado Cumple | 61 |
| Estado Parcial o Pendiente | 0 |
| Web y Móvil | 28 |
| Solo web | 29 |
| Web y Backend (recordatorio) | 1 |
| Solo Backend (correos) | 3 |

| Requisitos no funcionales | Cantidad |
|---|---|
| Total | 41 |
| Prioridad Debe / Debería / Podría | 25 / 15 / 1 |
| De prioridad M (en esta matriz) | 25, todos en Cumple |
| Estado Cumple | 34 |
| Estado Parcial (personas) | 1: RNF-29 |
| Estado Pendiente (personas) | 6: RNF-12, RNF-13 y RNF-37 a RNF-40 |

## Huecos

| Qué falta | Requisitos | Comentario |
|---|---|---|
| Sin necesidad de origen | RF-61 | Entró por control de cambios (CAM-19) |
| Sin historia de usuario | Ninguno | |
| Sin caso de uso | Ninguno | |
| Sin ningún diagrama | RF-61 | Es contenido fijo, sin lógica que modelar |
| Sin diagrama de secuencia | RF-01, RF-02, RF-05, RF-06, RF-07, RF-11, RF-13, RF-18, RF-19, RF-26, RF-31, RF-37, RF-38, RF-39, RF-40, RF-41, RF-42, RF-43, RF-44, RF-45, RF-49, RF-50, RF-51, RF-52, RF-53, RF-54, RF-55, RF-56, RF-58, RF-59, RF-60, RF-61 | Son 32. Tienen su diagrama de clases, salvo RF-61. Solo se dibujaron las secuencias relevantes |
| Sin prueba | Ninguno | |
| Sin caso CP propio | RF-05, RF-06, RF-07, RF-22, RF-41, RF-49, RF-51, RF-52, RF-53, RF-54, RF-55, RF-56, RF-59 | Son 13, ninguno de prioridad M. Tienen prueba automática |
| Sin la opinión de personas | RNF-12, RNF-13, RNF-29 y RNF-37 a RNF-40 | El guion está listo ([guion_pruebas_usuarios.md](guion_pruebas_usuarios.md)) |
