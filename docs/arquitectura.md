# Arquitectura (E-08)

Cómo está construido SIRM y por qué. Las decisiones vienen de [alcance_v4.md](../alcance_v4.md), secciones 5, 11 y 13. Los wireframes, que también forman parte de E-08, están en [wireframes.md](wireframes.md). Las clases, los principios de diseño y las demás secuencias (DS-03 a DS-07), en [diseno.md](diseno.md).

## Componentes

```mermaid
flowchart TB
    subgraph Navegador
        WEB["frontend/web<br/>Angular + Bootstrap<br/>cliente, personal y administrador"]
    end
    subgraph Telefono["Teléfono Android"]
        APP["frontend/mobile<br/>Ionic + Angular + Capacitor<br/>solo cliente"]
    end
    subgraph PC["PC local"]
        AW["backend/api-web<br/>Express, puerto 3000"]
        AM["backend/api-mobile<br/>Express, puerto 3001"]
        TC["Tarea de correos<br/>cada minuto"]
        BD[("PostgreSQL: sirm<br/>tablas y reglas de negocio")]
        CS["correos-simulados/<br/>archivos .html"]
    end

    WEB -- "HTTP/JSON + JWT de 8 h" --> AW
    APP -- "HTTP/JSON + JWT de 7 días" --> AM
    AW -- "SQL parametrizado" --> BD
    AM -- "SQL parametrizado" --> BD
    AW --- TC
    TC --> CS
```

| Parte | Responsabilidad |
|---|---|
| `frontend/web` | Pantallas de los tres roles. Solo habla con `api-web` |
| `frontend/mobile` | Pantallas del cliente en Android. Solo habla con `api-mobile` |
| `backend/api-web` | Todas las operaciones (sección 11.1) y la tarea de correos simulados |
| `backend/api-mobile` | Solo las operaciones del cliente (sección 11.2) |
| PostgreSQL | Datos y reglas de negocio. Es lo único que comparten las dos APIs |

## Decisiones principales

| Decisión | Motivo | Consecuencia |
|---|---|---|
| Las reglas viven en la base | La web y la app deben dar el mismo resultado | Las APIs no repiten reglas en JavaScript; una regla se cambia en un solo lugar, con una migración |
| Dos APIs independientes | La app expone solo lo del cliente | Hay código parecido en las dos, pero un cambio en una no afecta a la otra |
| Una restricción de exclusión como última defensa | Dos personas pueden pedir la última mesa a la vez | La tabla `reservas` rechaza el solapamiento aunque falle todo lo anterior |
| Correos simulados en archivos | No depender de un servicio externo | El contenido y el enlace se muestran sin configurar nada |
| Sin ORM | Que cada consulta se pueda leer y explicar | Los repositorios contienen SQL con parámetros (`$1`, `$2`) |
| Todo en local | Proyecto académico | No hay despliegue ni HTTPS |

## Capas de las APIs

Las dos tienen la misma estructura, con un archivo por recurso.

```mermaid
flowchart LR
    R["routes<br/>URL y middlewares"] --> C["controllers<br/>formato y respuesta HTTP"]
    C --> S["services<br/>arma la operación"]
    S --> RE["repositories<br/>SQL parametrizado"]
    RE --> D["database/connection.js<br/>pool de 10 conexiones"]
    D --> BD[("PostgreSQL")]
```

| Pieza | Qué hace |
|---|---|
| `middlewares/autenticar.js` | Comprueba el token y que la cuenta siga activa. Si no, 401 |
| `middlewares/autorizar.js` | Comprueba el rol. Si no corresponde, 403 |
| `utils/errores.js` | Convierte los errores de la base en respuestas HTTP, sin mostrar detalles internos en un 500 |
| `utils/contrasenas.js` | Revisa, cifra y compara contraseñas |
| `utils/validaciones.js` | Formato de los datos de entrada |
| `tareas/correos.tarea.js` | Solo en `api-web`: procesa los correos cada minuto |

## DS-01: recorrido de una reserva

El ejemplo es la web. En la app es igual, con `api-mobile`. La versión con los módulos reales, para exportar, es [ds01_reservar](uml/ds01_reservar.svg).

```mermaid
sequenceDiagram
    actor Cliente
    participant Web as frontend/web
    participant API as api-web
    participant BD as PostgreSQL

    Cliente->>Web: Elige la hora y confirma
    Web->>API: POST /api/reservas con el token
    API->>API: autenticar y autorizar
    API->>API: revisa el formato de los datos
    API->>BD: SELECT sp_crear_reserva_cliente(...)
    BD->>BD: espera su turno (LOCK TABLE)
    BD->>BD: revisa reglas y busca la mesa
    alt Cumple las reglas
        BD->>BD: guarda reserva, auditoría y avisos
        BD-->>API: reserva en JSON
        API-->>Web: 201 con la reserva
        Web-->>Cliente: Código, mesa y estado
    else No cumple una regla
        BD-->>API: error con mensaje y código RN
        API-->>Web: 400 o 409 con el mensaje
        Web-->>Cliente: Muestra el mensaje
    end
```

La llamada es una sola transacción: si algo falla, no se guarda nada.

## DS-02: correos simulados y recordatorios

```mermaid
sequenceDiagram
    participant T as Tarea (cada minuto)
    participant BD as PostgreSQL
    participant F as correos-simulados/
    actor Cliente

    T->>BD: fn_encolar_recordatorios()
    T->>BD: pide los correos pendientes
    BD-->>T: correos
    T->>F: escribe un .html por correo
    alt Se escribió
        T->>BD: marca enviada
    else Falló
        T->>BD: marca fallida y programa el reintento
    end
    Cliente->>F: abre el recordatorio
    Note over Cliente,F: El enlace abre /recordatorio en la web
```

El correo con la contraseña temporal (RF-59) es la excepción: se escribe al momento, sin pasar por la base.

## Seguridad

| Medida | Dónde |
|---|---|
| Contraseñas con bcrypt y rechazo de las predecibles | `utils/contrasenas.js` y `utils/contrasenas-bloqueadas.js` |
| Pausa del ingreso tras 10 intentos fallidos, común a la web y la app | `fn_registrar_ingreso` |
| Rol en cada ruta | `autorizar.js` |
| Cada cliente ve solo lo suyo | Rutinas de la base (RN-16) |
| SQL siempre con parámetros | `repositories/` |
| Usuario de base propio para las APIs, distinto de `postgres` | `sirm_app` |

El detalle y las limitaciones conocidas están en [trazabilidad_iso9126.md](trazabilidad_iso9126.md). Las tablas y rutinas, en [modelo_datos.md](modelo_datos.md).
