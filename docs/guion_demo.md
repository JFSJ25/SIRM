# Guion de la demo (CA-01 a CA-13)

Duración estimada: 25 a 30 minutos. Cada paso dice quién lo hace, dónde, qué se pulsa y qué debe verse. Al final de cada criterio, **Respaldo** indica la prueba automática que lo demuestra si algo falla en vivo.

- **D1** es el próximo día en que el restaurante abre (de martes a domingo), contado desde el día de la demo.
- Todas las cuentas de prueba usan la contraseña `Sirm2026*`.

## Preparación (el día anterior y 30 minutos antes)

**El día anterior**
1. Correr las cinco suites (ver README) y anotar que pasan (respaldo de CA-13).
2. Generar e instalar el APK en el emulador (README, "APK y emulador") y comprobar que la app abre.

**30 minutos antes**
1. **No hacer la demo un lunes:** el restaurante está cerrado y los datos de prueba no tienen reservas para ese día.
2. **Base nueva con fechas del día:** en pgAdmin, borrar y volver a crear `sirm`; ejecutar `backend/schemas/schema.sql` y después `backend/schemas/datos_prueba.sql`. Las reservas de prueba se crean respecto del día en que se cargan.
3. Abrir cuatro terminales:
   - `backend/api-web`: `npm run dev` (puerto 3000)
   - `backend/api-mobile`: `npm run dev` (puerto 3001)
   - `frontend/web`: `npm start` (puerto 4200)
   - emulador: `emulator -avd <nombre>`; cuando termine de arrancar, `adb reverse tcp:3001 tcp:3001` y abrir la app SIRM
4. Vaciar `backend/api-web/correos-simulados/`, para que solo aparezcan los correos de la demo.
5. En el navegador, dejar abiertas tres ventanas **privadas** distintas (la sesión es por pestaña): **Cliente**, **Personal** y **Admin**. Tener a mano pgAdmin con el Query Tool de `sirm`.

| Cuenta | Rol | Para qué |
|---|---|---|
| `cliente01@sirm.test` (Ana Pérez) | Cliente | Web y app (CA-01, CA-12) |
| `cliente02@sirm.test` (Bruno Salazar) | Cliente | CA-05 y CA-06 |
| `cliente14@sirm.test` (Nicolás Reyes) | Cliente | Contraseña restablecida (CA-11) |
| `cliente15@sirm.test` (Olga Suárez) | Cliente | Tiene 3 inasistencias (alerta de CA-07) |
| `personal1@sirm.test` (Diego Paredes) | Personal | CA-07 |
| `admin@sirm.test` (Andrea Molina) | Administrador | CA-08 y CA-10 |

---

## CA-01: el cliente reserva, modifica y cancela, en la web y en la app

**Web (ventana Cliente)**
1. En el inicio, sin ingresar: 4 personas, D1, Sin preferencia, **Ver horarios**. El sistema pide ingresar → `cliente01`. Vuelve con la búsqueda intacta.
2. Aparecen horarios cada 30 minutos (12:00 a 15:30 y 18:00 a 20:30). Elegir **19:00** → **Confirmar reserva**.
   - Se ve "Confirmada", el código `RES-…` y una mesa de 4 (la más pequeña en la que cabe el grupo).
3. **Mis reservas** → **Modificar** → cambiar a 3 personas y 20:00 → **Guardar cambios** → "Tu reserva fue modificada".
4. **Mis reservas** → **Cancelar** → confirmar en el diálogo → la reserva pasa al historial como Cancelada.

**App (emulador)**
1. Ingresar con `cliente01`. Abre en **Reservar**.
2. 2 personas, Terraza, D1 → **Ver horarios** → **13:30** → **Confirmar reserva**. Son 3 pasos (RNF-11).
3. **Mis reservas** → tocar la reserva → **Modificar** a 13:00 → guardar.
4. **Cancelar** → confirmar en el diálogo de Ionic.

**Respaldo:** `api-web/test/api.test.js › Ciclo de la reserva`; `api-mobile/test/api.test.js › Ciclo completo del cliente`; capturas 01 a 08 de [capturas_app](capturas_app).

## CA-02: nunca dos reservas activas solapadas en la misma mesa

Se muestra con la prueba que lanza dos solicitudes **al mismo tiempo**, una por cada API, por la única mesa de 10 personas.

1. En una quinta terminal, desde `backend/api-mobile`: `node --test --test-force-exit test/coexistencia.test.js`. Trabaja sobre `sirm_pruebas`, nunca sobre `sirm`.
2. Mostrar que pasa `CP-13 y CA-02: dos clientes piden la última mesa a la vez, uno por cada API`: una se crea (201) y la otra recibe 409.
3. Explicar la última defensa: la restricción `reservas_mesa_sin_solapamiento` de `schema.sql` (`EXCLUDE USING gist`).

**Respaldo:** `backend/schemas/pruebas/concurrencia.test.js` (10 conexiones a la vez).

## CA-03: nunca una mesa más chica que el grupo

1. Ventana Cliente: reservar para **5 personas** en D1 a las 12:00 → la mesa asignada es de 6 (las de 4 no sirven).
2. En pgAdmin, mostrar que ninguna reserva tiene una mesa más chica que el grupo:
   ```sql
   SELECT count(*) FROM reservas r JOIN mesas m ON m.id = r.mesa_id WHERE m.capacidad < r.numero_personas;
   ```
   Resultado esperado: `0`.

**Respaldo:** `crear_reserva.test.js › CP-01`.

## CA-04: se rechaza lo que está fuera de las reglas

En la ventana Cliente, en **Reservar**:
1. **Un lunes** (en el calendario): "No hay horarios disponibles".
2. **4 personas en D1:** la última hora de la noche es **20:30**; no se ofrece 21:00, porque la reserva terminaría después del cierre.
3. **8 personas en D1:** a la noche solo hasta **20:00** (turno de grupos).
4. **11 personas:** el botón + no pasa de 10, y el mensaje indica contactar al restaurante.
5. **Fecha pasada:** el calendario no la deja elegir. **A más de 30 días:** no hay horarios.
6. Fecha cerrada o bloqueada: se muestra en CA-08.

**Respaldo:** `disponibilidad.test.js` (CP-05 a CP-09, RN-04, RN-17).

## CA-05: el cliente no modifica ni cancela con menos de 2 horas

1. Ventana Cliente: salir e ingresar con `cliente02`. Reservar para **8 personas** en D1 a las 12:00 (queda en la mesa 18, que los datos de prueba no usan). Copiar el código.
2. En pgAdmin, llevar esa reserva a "dentro de una hora" (hacerlo antes de las 21:30):
   ```sql
   UPDATE reservas
   SET fecha = fn_ahora_local()::date,
       hora_inicio = (fn_ahora_local() + interval '1 hour')::time,
       hora_fin = (fn_ahora_local() + interval '3 hours')::time
   WHERE codigo = 'RES-...';
   ```
3. En **Mis reservas**, **Cancelar** → "Solo puedes modificar o cancelar hasta 2 horas antes. Contacta al restaurante."
4. Ventana Personal (CA-07): esa misma reserva **sí** se cancela, con motivo.

**Respaldo:** `modificar_cancelar.test.js › CP-11`.

## CA-06: un cliente no ve lo ajeno; la app rechaza al personal

1. Ventana Cliente (con `cliente02`): escribir en la barra `http://localhost:4200/mis-reservas/<código de una reserva de cliente01>` → "Reserva no encontrada".
2. Escribir `http://localhost:4200/admin` → vuelve al inicio.
3. App: cerrar sesión (Perfil) e ingresar con `personal1@sirm.test` → mensaje de que la app es solo para clientes (403).
4. Explicar que la API también lo rechaza: abrir `backend/api-web/test/api-web.http` y mostrar las peticiones con un token de otro rol.

**Respaldo:** `api.test.js › CP-15`; `admin.test.js › CP-16`; `api-mobile/test/api.test.js › CP-17`.

## CA-07: el personal atiende el día

Ventana Personal, con `personal1`:
1. **Reservas:** las de hoy ordenadas por hora y mesa, con el resumen arriba. La alerta amarilla muestra a Olga Suárez con 3 inasistencias; abrirla. Olga sigue activa.
2. **Nueva reserva:** 2 personas, D1, 19:30, **Sin cuenta**, nombre "Cliente telefónico demo", teléfono `0987654321`, Por teléfono → **Registrar reserva** → "Reserva registrada", Pendiente.
3. **Reservas** → ir a D1 con la flecha → en esa reserva, **Confirmar** → Confirmada.
4. **Más** → **Cambiar mesa** → elegir otra → "cambió de mesa".
5. Volver a hoy: buscar la reserva de CA-05 → **Más** → **Cancelar reserva** con el motivo "Llamó para cancelar" → Cancelada.
6. **Llegó** sobre una reserva de hoy que ya empezó → Completada. **No asistió** sobre una que todavía no pasa los 15 minutos → mensaje de tolerancia. Para mostrar el caso aceptado, usar el `UPDATE` de "Probar la inasistencia" del README.
7. **Mesas por hora:** la cuadrícula del día.

**Respaldo:** `personal.test.js › CA-07`, `› CP-18`, `› CP-19`, `› CP-20`.

## CA-08: los cambios del administrador cambian la disponibilidad

Ventana Admin, con `admin`. Tener en la ventana Cliente la búsqueda de 2 personas, D1, Terraza:
1. **Cierres y bloqueos** → **Fechas cerradas**: cerrar D1 con motivo "Feriado". Si hay reservas, el aviso dice cuántas; confirmar.
   - En la ventana Cliente, volver a buscar D1 → sin horarios.
   - Quitar la fecha cerrada.
2. **Horarios y reglas** → **Turnos de ingreso**: cambiar el último ingreso de la cena de 20:30 a 19:30 → en la ventana Cliente ya no aparece 20:00. Devolverlo a 20:30.
3. **Mesas y zonas** → **Desactivar** una mesa con reservas futuras: aparece el aviso con la cantidad. Continuar e ir a **Reservas**: el aviso amarillo muestra esas reservas (CP-28); **Atender** → **Más** → **Cambiar mesa** y desaparece la resuelta. **Eliminar** una mesa con reservas: se rechaza (solo se desactiva). Al terminar, volver a activarla.
4. **Horarios y reglas** → **Reglas de reserva**: mostrar que cada regla tiene su rango (por ejemplo, la anticipación mínima).

**Respaldo:** `admin.test.js › RF-46 y CA-08`, `› RF-47 y CA-08`, `› RF-48 y CA-08`, `› CP-21`, `› CP-22`, `› CP-28`.

## CA-09: notificaciones in-app y correos simulados

1. Ventana Cliente (`cliente01`) → **Notificaciones**: los avisos de crear, modificar y cancelar de CA-01. Marcar uno como leído.
2. App → **Avisos**: los mismos avisos.
3. Abrir la carpeta `backend/api-web/correos-simulados/`: aparece un archivo `.html` por correo. Cada minuto la terminal de `api-web` anuncia los que generó. Abrir el de la confirmación.
4. **Recordatorio** (los clientes sin cuenta no reciben correo, por eso se usa una clienta con cuenta):
   - Ventana Personal → **Nueva reserva**: 2 personas, D1, **15:00**, **Con cuenta**, buscar "carla" → Carla Núñez → **Registrar reserva**. Queda Pendiente.
   - Ventana Admin → **Horarios y reglas** → subir "Anticipación del recordatorio por correo (horas)" a 48 → **Guardar reglas**.
   - Esperar un minuto. En `correos-simulados/` aparecen los recordatorios de las próximas 48 horas; abrir el de Carla Núñez.
   - Pulsar el enlace → **Confirmar asistencia** → "Confirmaste tu asistencia". En la ventana Personal, la reserva pasa a Confirmada.
   - Devolver el parámetro a 24.
5. **Un fallo no afecta la reserva:** explicarlo con la prueba `correos.test.js › CP-23` (la carpeta sin permiso de escritura: la reserva se crea y el correo queda `fallida` para reintentarse).

**Respaldo:** `correos.test.js › CA-09`, `› CP-23`, `› CP-24`.

## CA-10: toda acción queda auditada

Ventana Admin → **Auditoría** → filtrar por el código de la reserva de CA-07. Se ven, con quién y cuándo:
- la creación;
- la confirmación;
- el cambio de mesa (valor anterior y nuevo);
- para la reserva de CA-05, la cancelación con su motivo.

**Respaldo:** `reportes.test.js › RF-57, RF-58 y CP-25`.

## CA-11: contraseñas con hash

En pgAdmin:
```sql
SELECT correo, contrasena_hash FROM usuarios ORDER BY id LIMIT 3;
```
Cada hash empieza con `$2b$10$` (bcrypt con sal) y ninguno es la contraseña escrita.

Para mostrar la regla de las contraseñas (RF-01), en **Crear cuenta** escribe `Sirm2026/*/*/*/*///*/*`: se rechaza por predecible, aunque tiene 22 caracteres. Una frase como `gato azul come pan` sí se acepta.

Para mostrar qué pasa si alguien olvida su contraseña (RF-59):
1. Ventana Admin → **Clientes** → buscar a Nicolás Reyes (`cliente14`) → **Restablecer contraseña** → confirmar.
2. El aviso verde muestra una contraseña temporal al azar, con el icono para copiarla. Copiarla.
3. En `correos-simulados/` aparece al momento `correo-contrasena-<id>.html` con la misma contraseña.
4. Ingresar con `cliente14` y esa contraseña. `Sirm2026*` ya no sirve para esa cuenta.

**Respaldo:** `api.test.js › Registro, ingreso y sesión (RF-01, RF-03, CA-11)`; `admin.test.js › RF-59`.

## CA-12: la misma operación da el mismo resultado en la web y en la app

1. App (`cliente01`): reservar 2 personas, D1, 14:00, Interior. Anotar el código y la mesa.
2. Web (`cliente01`) → **Mis reservas**: aparece la misma reserva, con el mismo código y la misma mesa. **Modificar** a 14:30.
3. App → **Mis reservas** (volver a la pestaña): muestra 14:30, y **Avisos** muestra "Reserva modificada".
4. App → **Cancelar** → en la web aparece Cancelada.
5. Las mismas reglas dan el mismo mensaje en las dos: con la reserva de CA-03 todavía activa (D1, 12:00), intentar en la web y en la app otra para D1 a las 12:30 → las dos dicen "El cliente ya tiene otra reserva activa en ese horario."

**Respaldo:** `api-mobile/test/coexistencia.test.js › CA-12 y RNF-23`, `› CA-12 y RNF-35`; [revision_app.md](revision_app.md), revisión del 19 de diciembre (capturas 05 a 08).

## CA-13: la demo completa sin errores

- Se cumple si los pasos anteriores salen como se describe.
- Además, mostrar la última ejecución de GitHub Actions en verde (las pruebas de la base y de las dos APIs) y el resultado de las cinco suites del día anterior.

## Si algo falla en vivo

| Problema | Qué hacer |
|---|---|
| La web no carga datos | Revisar que `api-web` siga corriendo (terminal 1); `npm run dev` se reinicia solo al guardar archivos |
| La app muestra "No se pudo conectar" | Revisar que `api-mobile` siga en el 3001 y repetir `adb reverse tcp:3001 tcp:3001` (se pierde al reiniciar el emulador o desconectar el cable) |
| No hay horarios en D1 | Elegir el día siguiente; revisar que no sea una fecha cerrada que quedó de CA-08 |
| Un paso no sale como el guion | Mostrar la prueba de **Respaldo** de ese criterio y seguir |
| Hay que volver a empezar | Recrear `sirm` (preparación, paso 2) y volver a ingresar en cada ventana |

## Ensayo (14 de diciembre de 2026)

Se siguió el guion sobre `sirm_pruebas`, recién cargada con `datos_prueba.sql` (D1 = martes 15). `api-web` y `api-mobile` corrían a la vez y cada paso se hizo con las mismas peticiones que envían la web y la app. Las pantallas de esos pasos se habían recorrido el mismo día en Firefox (`revision_web.md`) y la app en el emulador en F7 (`revision_app.md`).

| Criterio | Resultado del ensayo |
|---|---|
| CA-01 | Web: 4 personas a las 19:00 → mesa 7 (de 4), modificada a 20:00 y cancelada. App: 2 personas en Terraza a las 13:30 → mesa 11, modificada a 13:00 y cancelada |
| CA-02 | `coexistencia.test.js`: 5 de 5, incluida la última mesa pedida a la vez por las dos APIs |
| CA-03 | 5 personas → mesa 15 (de 6); la consulta de pgAdmin da 0 |
| CA-04 | Lunes sin horarios; 4 personas hasta las 20:30, sin 21:00; 8 personas hasta las 20:00; 11 personas: "El máximo es de 10 personas por reserva…"; a 31 días, sin horarios |
| CA-05 | 8 personas → mesa 18; después del `UPDATE`, cancelar responde "Solo puedes modificar o cancelar hasta 2 horas antes…"; el personal sí la cancela |
| CA-06 | La reserva de otro cliente: "Reserva no encontrada."; personal en la app: 403 "Esta aplicación es solo para clientes…" |
| CA-07 | Alerta de Olga Suárez; reserva sin cuenta Pendiente → Confirmada → cambio de mesa; "No asistió" antes de tiempo rechazado por la tolerancia |
| CA-08 | Cerrar D1 avisa 4 reservas y, confirmado, deja D1 sin horarios; el turno hasta las 19:30 quita las 20:00; desactivar la mesa 1 avisa 6 reservas; eliminarla se rechaza |
| CA-09 | 7 avisos de `cliente01`, iguales en la web y en la app; recordatorio de Carla Núñez en `correos-simulados/` en menos de un minuto; el enlace confirmó la reserva |
| CA-10 | La reserva de CA-07 muestra creada, cambio de estado y cambio de mesa; la de CA-05, el motivo de la cancelación |
| CA-11 | Los hashes empiezan con `$2b$10$` |
| CA-12 | La reserva de la app aparece en la web con el mismo código y la misma mesa; la modificación de la web se ve en la app, con su aviso; a la misma hora que otra propia, las dos APIs responden 409 con el mismo mensaje |

**Corregido en el guion por el ensayo:** el recordatorio de CA-09 usaba una reserva de `cliente01` a las 15:00, que chocaba con la de CA-12 (14:00 a 15:30) del mismo cliente (RN-25). Ahora el personal registra la reserva para Carla Núñez.

## Repaso de lo que cambió (19 de diciembre de 2026)

No es un ensayo completo: se repitieron solo los pasos afectados por los cambios posteriores al 14 de diciembre, sobre `sirm_pruebas` recién cargada.

| Criterio | Resultado |
|---|---|
| CA-01 y CA-12, en la app | Reservar, modificar y cancelar, con la misma reserva en la web y en el emulador ([revision_app.md](revision_app.md)) |
| CA-06, en la app | `personal1` recibe "Esta aplicación es solo para clientes…" |
| CA-08, mesa desactivada | Desactivar la mesa 1 avisa 7 reservas; al confirmar, aparecen en el aviso de Reservas |
| CA-11, contraseña restablecida | La temporal del aviso es la misma del correo simulado, y `cliente14` ingresa con ella |

Conviene un ensayo completo del equipo antes de la presentación.
