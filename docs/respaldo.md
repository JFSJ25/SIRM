# Respaldo y restauración de la base (RNF-10)

La base `sirm` es local. El respaldo es un archivo con formato *Custom* de PostgreSQL. Ese archivo guarda tablas, datos, índices, restricciones, rutinas, triggers, vistas y permisos. Los respaldos se guardan en `respaldos/`, una carpeta que Git ignora porque contiene datos.

## Hacer un respaldo

**Con pgAdmin**
1. Clic derecho en la base `sirm` → **Backup…**
2. *Filename:* `C:\SIRM\respaldos\sirm_AAAAMMDD.dump`. *Format:* **Custom**.
3. **Backup**. Al terminar, pgAdmin muestra "Backup completed".

**Con la consola** (es lo que pgAdmin ejecuta por dentro):
```
pg_dump -U postgres -d sirm -Fc -f respaldos/sirm_AAAAMMDD.dump
```

## Restaurar

Se restaura siempre en una base **vacía**. Si hace falta reemplazar `sirm`, primero se detienen las dos APIs, se cambia el nombre de la base actual (por ejemplo, a `sirm_vieja`) y después se restaura en una `sirm` nueva.

**Con pgAdmin**
1. Clic derecho en *Databases* → **Create → Database…**, con el nombre `sirm` (o `sirm_restaurada` si solo es para probar).
2. Clic derecho en esa base → **Restore…**. *Format:* **Custom or tar**. *Filename:* el archivo `.dump`.
3. **Restore**.

**Con la consola**
```
createdb -U postgres sirm_restaurada
pg_restore -U postgres -d sirm_restaurada respaldos/sirm_AAAAMMDD.dump
```

El rol `sirm_app` no forma parte del respaldo, porque los roles pertenecen al servidor y no a la base. Si se restaura en otro servidor, primero se crea `sirm_app` (`schema.sql` muestra cómo) y se le asigna una contraseña. Los permisos sobre tablas y rutinas sí van en el respaldo.

## Comprobar la restauración
1. En las dos bases, contar las filas de cada tabla: deben coincidir.
2. Ejecutar `SELECT * FROM fn_horarios_disponibles('AAAA-MM-DD', 4, NULL);` para una fecha abierta: deben salir los mismos horarios.
3. Abrir la web contra la base restaurada e ingresar con una cuenta de prueba.

## Prueba realizada (14 de diciembre de 2026)

PostgreSQL 18 en Windows. Se usaron `pg_dump` y `pg_restore` de la consola, que son los mismos programas que usa pgAdmin.

1. Respaldo de `sirm` con `pg_dump -Fc` → `respaldos/sirm.dump` (91 KB).
2. Base nueva `sirm_restaurada` y `pg_restore` del archivo: terminó sin errores.
3. Comparación entre `sirm` y `sirm_restaurada`: los conteos son iguales.

| Tabla u objeto | `sirm` | `sirm_restaurada` |
|---|---|---|
| zonas | 2 | 2 |
| usuarios | 20 | 20 |
| mesas | 18 | 18 |
| horarios_atencion | 7 | 7 |
| turnos_ingreso | 3 | 3 |
| configuracion | 16 | 16 |
| fechas_cerradas | 0 | 0 |
| bloqueos | 0 | 0 |
| reservas | 100 | 100 |
| notificaciones | 46 | 46 |
| auditoria | 105 | 105 |
| rutinas `fn_` y `sp_` | 33 | 33 |
| restricciones | 102 | 102 |

4. En las dos bases se obtuvo el mismo resultado:
   - `fn_horarios_disponibles('2026-12-17', 4, NULL)` devolvió 28 horarios.
   - `sp_crear_reserva_cliente` creó una reserva Confirmada, dentro de una transacción que después se deshizo.
   - `sirm_app` conserva sus permisos sobre las tablas y las rutinas.
5. Al terminar se borró `sirm_restaurada`.

**Resultado:** el respaldo se restaura completo y la base restaurada funciona.

## Segunda prueba (19 de diciembre de 2026)

Se repitió porque las migraciones 019 a 023 agregaron parámetros, columnas, procedimientos y triggers. Mismo procedimiento: `pg_dump -Fc` de `sirm` (`respaldos/sirm_20261219.dump`, 96 KB) y `pg_restore` en `sirm_restaurada`, sin errores.

| Tabla u objeto | `sirm` | `sirm_restaurada` |
|---|---|---|
| zonas | 2 | 2 |
| usuarios | 26 | 26 |
| mesas | 18 | 18 |
| horarios_atencion | 7 | 7 |
| turnos_ingreso | 3 | 3 |
| configuracion | 18 | 18 |
| fechas_cerradas | 0 | 0 |
| bloqueos | 0 | 0 |
| reservas | 104 | 104 |
| notificaciones | 66 | 66 |
| auditoria | 112 | 112 |
| rutinas `fn_` y `sp_` | 38 | 38 |
| triggers | 4 | 4 |
| vistas | 3 | 3 |
| restricciones | 104 | 104 |

- El contenido de las 11 tablas es idéntico, fila por fila, no solo en cantidad.
- `fn_horarios_disponibles('2026-12-23', 4, NULL)` devolvió los mismos 28 horarios en las dos.
- En la restaurada se creó una reserva, dentro de una transacción que se deshizo, y el trigger impidió modificar la auditoría.
- `sirm_app` conserva sus permisos. Al terminar se borró `sirm_restaurada`.

**Resultado:** el procedimiento sigue funcionando con la base actual.
