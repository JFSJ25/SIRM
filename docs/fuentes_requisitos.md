# Fuente de cada requisito

De dónde sale cada requisito de [alcance_v4.md](../alcance_v4.md) (versión 4.21). Forma parte de la especificación de requisitos ([srs_29148.md](srs_29148.md), E-05).

**Fuentes que se usan**

| Fuente | Qué es |
|---|---|
| NEC-01 a NEC-11 | Necesidades del *Plan de Ingeniería*, sección 2 |
| NEC-12 | Necesidad agregada en el segundo parcial (CAM-25), a partir del cuarto problema de la sección 1.1 del Plan |
| Plan X.Y | Sección del Plan: problema (1.1), interesados (1.3), restricciones (1.4), alcance (1.5), calidad (4.2), prácticas (7), organización (8) |
| Plan RN-xx | Regla con la numeración del Plan. La correspondencia está en [gestion_cambios.md](gestion_cambios.md) |
| RN-xx | Regla de negocio del alcance, sección 7 |
| C-xx | Cambio respecto a versiones anteriores, sección 1.4 del alcance |
| CAM-xx | Cambio registrado en [gestion_cambios.md](gestion_cambios.md) |

> **Por revisar:** el Plan no une cada necesidad con un requisito. Los enlaces NEC → requisito marcados **(propuesto)** en la columna Comentario son una propuesta que el equipo debe confirmar.

## Necesidades

| ID | Interesado | Necesidad | Requisitos funcionales | Requisitos no funcionales |
|---|---|---|---|---|
| NEC-01 | Cliente | Reservar una mesa en pocos pasos desde el celular o el computador, sin tener que llamar al restaurante. | RF-01, RF-14 | RNF-11, RNF-12, RNF-14, RNF-15, RNF-21, RNF-23, RNF-29, RNF-30, RNF-35, RNF-37, RNF-38, RNF-40 |
| NEC-02 | Cliente | Conocer la disponibilidad real por fecha, hora, número de personas y zona antes de reservar. | RF-08, RF-09, RF-10, RF-11, RF-12, RF-13 | RNF-16, RNF-32 |
| NEC-03 | Cliente | Recibir confirmación inmediata de su reserva y un recordatorio previo. | RF-16, RF-17, RF-24, RF-25, RF-26, RF-27, RF-28, RF-29, RF-30 | RNF-09 |
| NEC-04 | Cliente | Modificar o cancelar su reserva por sí mismo dentro del plazo permitido. | RF-18, RF-19, RF-20, RF-21 | — |
| NEC-05 | Personal de sala | Ver las reservas del día ordenadas por hora y por mesa, de forma rápida y legible durante el servicio. | RF-31, RF-39, RF-40, RF-41 | RNF-13, RNF-14, RNF-29, RNF-32, RNF-37, RNF-38, RNF-40 |
| NEC-06 | Personal de sala | Registrar en el mismo sistema las reservas hechas por teléfono o en persona. | RF-32, RF-33, RF-34 | — |
| NEC-07 | Personal de sala | Registrar la llegada del cliente y la inasistencia para liberar mesas a tiempo. | RF-35, RF-36, RF-38 | — |
| NEC-08 | Administrador | Configurar mesas, horarios, días cerrados y reglas de reserva sin depender de un programador. | RF-42, RF-43, RF-44, RF-45, RF-46, RF-47, RF-48, RF-49, RF-50 | RNF-17 |
| NEC-09 | Administrador | Obtener reportes de ocupación, cancelaciones e inasistencias para decidir. | RF-53, RF-54, RF-55, RF-56 | — |
| NEC-10 | Administrador | Garantizar que no existan dobles reservas ni sobrecupo en ninguna franja horaria. | RF-09, RF-15, RF-22, RF-23, RF-37, RF-44, RF-45, RF-60 | RNF-03, RNF-07, RNF-08, RNF-19, RNF-23, RNF-28, RNF-39 |
| NEC-11 | Todos | Proteger los datos personales y limitar el acceso según el rol de cada usuario. | RF-01, RF-02, RF-03, RF-04, RF-05, RF-06, RF-07, RF-51, RF-52, RF-59 | RNF-01, RNF-02, RNF-04, RNF-05, RNF-06, RNF-27, RNF-41 |
| NEC-12 | Administrador | Saber quién creó, modificó o canceló cada reserva y cuándo. | RF-57, RF-58 | RNF-28 |

## Requisitos funcionales

| ID | Módulo | Necesidad | Otras fuentes | Comentario |
|---|---|---|---|---|
| RF-01 | M1 | NEC-01, NEC-11 | Plan 1.5.2 (M1); CAM-21 | (propuesto) |
| RF-02 | M1 | NEC-11 | Plan 1.5.2 (M1) | (propuesto) |
| RF-03 | M1 | NEC-11 | Plan 1.5.2 (M1) | (propuesto) |
| RF-04 | M1 | NEC-11 | Plan 1.5.4; RN-16 | (propuesto) |
| RF-05 | M1 | NEC-11 | Plan 1.5.2 (M1) | (propuesto) |
| RF-06 | M1 | NEC-11 | CAM-21; NIST SP 800-63B-4 | (propuesto) |
| RF-07 | M1 | NEC-11 | Plan 1.4 (Legales) y 1.5.2 (M1) | (propuesto) |
| RF-08 | M2 | NEC-02 | Plan 1.5.2 (M2) | (propuesto) |
| RF-09 | M2 | NEC-02, NEC-10 | RN-03, RN-04, RN-07, RN-17 | (propuesto) |
| RF-10 | M2 | NEC-02 | Plan 1.5.1; RN-06 | (propuesto) |
| RF-11 | M2 | NEC-02 | Plan 1.5.2 (M2); CAM-11 | (propuesto) |
| RF-12 | M2 | NEC-02 | RN-05, RN-17 | (propuesto) |
| RF-13 | M2 | NEC-02 | RN-10; C-03 | (propuesto) |
| RF-14 | M3 | NEC-01 | Plan 1.5.2 (M3); RN-23 | (propuesto) |
| RF-15 | M3 | NEC-10 | Plan 1.5.2 (M2); RN-02, RN-10 | (propuesto) |
| RF-16 | M3 | NEC-03 | Plan 1.5.2 (M3); RN-15, RN-19 | (propuesto) |
| RF-17 | M3 | NEC-03 | Plan 1.5.2 (M3) | (propuesto) |
| RF-18 | M3 | NEC-04 | Plan 1.5.2 (M3) | (propuesto) |
| RF-19 | M3 | NEC-04 | RN-16 | (propuesto) |
| RF-20 | M3 | NEC-04 | RN-08, RN-20 | (propuesto) |
| RF-21 | M3 | NEC-04 | RN-08 | (propuesto) |
| RF-22 | M3 | NEC-10 | RN-25 | (propuesto) |
| RF-23 | M3 | NEC-10 | Plan RN-05; RN-11 | (propuesto) |
| RF-24 | M4 | NEC-03 | Plan 1.5.2 (M4) | (propuesto) |
| RF-25 | M4 | NEC-03 | Plan 1.5.2 (M4); C-05 | (propuesto) |
| RF-26 | M4 | NEC-03 | Plan 1.5.2 (M4); C-05 | (propuesto) |
| RF-27 | M4 | NEC-03 | Plan 1.4 (Operativas) y 1.5.2 (M4); CAM-14 | (propuesto) |
| RF-28 | M4 | NEC-03 | Plan 1.5.2 (M4); CAM-14 | (propuesto) |
| RF-29 | M4 | NEC-03 | Plan 1.5.2 (M4); CAM-15 | (propuesto) |
| RF-30 | M4 | NEC-03 | Plan 4.2 (Fiabilidad); CAM-15 | (propuesto) |
| RF-31 | M5 | NEC-05 | Plan 1.5.2 (M5) | (propuesto) |
| RF-32 | M5 | NEC-06 | Plan 1.5.2 (M5); RN-05, RN-24 | (propuesto) |
| RF-33 | M5 | NEC-06 | Plan RN-09; RN-15 | (propuesto) |
| RF-34 | M5 | NEC-06 | Plan RN-06; RN-09 | (propuesto) |
| RF-35 | M5 | NEC-07 | Plan 1.5.2 (M5); RN-18 | (propuesto) |
| RF-36 | M5 | NEC-07 | Plan RN-07; RN-13; C-07 | (propuesto) |
| RF-37 | M5 | NEC-10 | Plan 1.5.2 (M5); RN-02, RN-22 | (propuesto) |
| RF-38 | M5 | NEC-07 | Plan RN-08; RN-14 | (propuesto) |
| RF-39 | M5 | NEC-05 | Plan 1.5.2 (M5) | (propuesto) |
| RF-40 | M5 | NEC-05 | Plan 1.1 (control de aforo) | (propuesto) |
| RF-41 | M5 | NEC-05 | Plan 1.5.2 (M5); CAM-13 | (propuesto) |
| RF-60 | M5 | NEC-10 | RN-26; CAM-24 | (propuesto) |
| RF-42 | M6 | NEC-08 | Plan 1.5.2 (M6) | (propuesto) |
| RF-43 | M6 | NEC-08 | Plan 1.5.2 (M6); RN-17 | (propuesto) |
| RF-44 | M6 | NEC-08, NEC-10 | Plan 1.5.2 (M6, baja lógica) | (propuesto) |
| RF-45 | M6 | NEC-08, NEC-10 | Plan 1.5.2 (M6); CAM-13 | (propuesto) |
| RF-46 | M6 | NEC-08 | Plan 1.5.2 (M6); RN-03, RN-04 | (propuesto) |
| RF-47 | M6 | NEC-08 | Plan 1.5.1; RN-03 | (propuesto) |
| RF-48 | M6 | NEC-08 | Plan 1.5.2 (M6); CAM-13 | (propuesto) |
| RF-49 | M6 | NEC-08 | Plan RN-10; RN-17 | (propuesto) |
| RF-50 | M6 | NEC-08 | Plan 1.5.2 (M6); RN-17 | (propuesto) |
| RF-51 | M6 | NEC-11 | Plan 1.5.2 (M6) | (propuesto) |
| RF-52 | M6 | NEC-11 | Plan RN-08; RN-14 | (propuesto) |
| RF-59 | M6 | NEC-11 | C-06; CAM-20 | (propuesto) |
| RF-53 | M7 | NEC-09 | Plan 1.5.2 (M7) | (propuesto) |
| RF-54 | M7 | NEC-09 | Plan 1.5.2 (M7) | (propuesto) |
| RF-55 | M7 | NEC-09 | Plan 1.5.2 (M7) | (propuesto) |
| RF-56 | M7 | NEC-09 | Plan 1.5.2 (M7) | (propuesto) |
| RF-57 | M8 | NEC-12 | Plan 1.5.2 (M8); RN-21 | (propuesto) |
| RF-58 | M8 | NEC-12 | Plan 1.5.2 (M8) | (propuesto) |
| RF-61 | Contenido | — | CAM-19 (páginas de contenido) | Sin necesidad de origen: entró por control de cambios |

## Requisitos no funcionales

| ID | Característica (ISO/IEC 9126) | Necesidad | Otras fuentes | Comentario |
|---|---|---|---|---|
| RNF-01 | Funcionalidad: seguridad | NEC-11 | Plan 1.5.2 (M8); CAM-21 | (propuesto) |
| RNF-02 | Funcionalidad: seguridad | NEC-11 | Plan 4.2 (Funcionalidad) | (propuesto) |
| RNF-03 | Funcionalidad: exactitud | NEC-10 | Plan 4.2 (Funcionalidad) | (propuesto) |
| RNF-04 | Funcionalidad: seguridad | NEC-11 | Plan 1.5.4; RN-16 | (propuesto) |
| RNF-05 | Funcionalidad: seguridad | NEC-11 | Plan 4.2 (Funcionalidad); CAM-18 | (propuesto) |
| RNF-06 | Funcionalidad: seguridad | NEC-11 | Plan 1.5.4 | (propuesto) |
| RNF-07 | Funcionalidad: exactitud | NEC-10 | Plan RN-01; Plan 4.2 (Funcionalidad) | (propuesto) |
| RNF-08 | Fiabilidad: madurez | NEC-10 | Plan 4.2 (Fiabilidad) | (propuesto) |
| RNF-09 | Fiabilidad: tolerancia a fallos | NEC-03 | Plan 4.2 (Fiabilidad) | (propuesto) |
| RNF-10 | Fiabilidad: recuperabilidad | — | Plan 4.2 (Fiabilidad) y 1.5.6 | Técnico: viene del Plan, no de una necesidad |
| RNF-11 | Usabilidad: operabilidad | NEC-01 | Plan 4.2 (Usabilidad) | (propuesto) |
| RNF-12 | Usabilidad: comprensibilidad | NEC-01 | Plan 4.2 (Usabilidad) | (propuesto) |
| RNF-13 | Usabilidad: facilidad de aprendizaje | NEC-05 | Plan 4.2 (Usabilidad) | (propuesto) |
| RNF-14 | Usabilidad: operabilidad | NEC-01, NEC-05 | Plan 1.5.2 (M5); Plan 4.2 (Portabilidad) | (propuesto) |
| RNF-15 | Usabilidad: comprensibilidad | NEC-01 | Plan 4.2 (Usabilidad) | (propuesto) |
| RNF-16 | Eficiencia: comportamiento temporal | NEC-02 | Plan 4.2 (Eficiencia) | (propuesto) |
| RNF-17 | Mantenibilidad: cambiabilidad | NEC-08 | Plan 4.2 (Mantenibilidad) | (propuesto) |
| RNF-18 | Mantenibilidad: analizabilidad | — | Plan 4.2 (Mantenibilidad); C-02 | Técnico: viene del Plan, no de una necesidad |
| RNF-19 | Mantenibilidad: facilidad de prueba | NEC-10 | Plan 7 (pruebas automatizadas) | (propuesto) |
| RNF-20 | Mantenibilidad: facilidad de prueba | — | Plan 7 (integración continua) | Técnico: viene del Plan, no de una necesidad |
| RNF-21 | Portabilidad: adaptabilidad | NEC-01 | Plan 4.2 (Portabilidad) | (propuesto) |
| RNF-22 | Portabilidad: instalabilidad | — | Plan 1.4 (Económicas) y 4.2 (Portabilidad) | Técnico: viene del Plan, no de una necesidad |
| RNF-23 | Portabilidad: coexistencia | NEC-01, NEC-10 | Plan 1.4 (Técnicas); C-01, C-02 | (propuesto) |
| RNF-24 | Mantenibilidad: cambiabilidad | — | Plan 8.2 y 8.3 | Técnico: viene del Plan, no de una necesidad |
| RNF-25 | Funcionalidad: idoneidad | — | Plan 4.2 (Funcionalidad); interesado Docente (Plan 1.3) | Técnico: viene del Plan, no de una necesidad |
| RNF-26 | Funcionalidad: interoperabilidad | — | Plan 1.4 (Técnicas); C-01, C-12 | Técnico: viene del Plan, no de una necesidad |
| RNF-27 | Funcionalidad: cumplimiento | NEC-11 | Plan 1.4 (Legales) | (propuesto) |
| RNF-28 | Fiabilidad: cumplimiento | NEC-10, NEC-12 | Plan 1.4 (Técnicas); C-02 | (propuesto) |
| RNF-29 | Usabilidad: atractividad | NEC-01, NEC-05 | Plan 4.2 (Usabilidad) | (propuesto) |
| RNF-30 | Usabilidad: cumplimiento | NEC-01 | Plan 1.3 (perfil técnico variado) | (propuesto) |
| RNF-31 | Eficiencia: utilización de recursos | — | Plan 1.4 (Económicas) y 4.2 (Eficiencia) | Técnico: viene del Plan, no de una necesidad |
| RNF-32 | Eficiencia: cumplimiento | NEC-02, NEC-05 | Plan 4.2 (Eficiencia) | (propuesto) |
| RNF-33 | Mantenibilidad: estabilidad | — | Plan 7 (pruebas automatizadas) | Técnico: viene del Plan, no de una necesidad |
| RNF-34 | Mantenibilidad: cumplimiento | — | C-11; Plan 7 (estándares de código) | Técnico: viene del Plan, no de una necesidad |
| RNF-35 | Portabilidad: reemplazabilidad | NEC-01 | Plan 1.4 (Técnicas) | (propuesto) |
| RNF-36 | Portabilidad: cumplimiento | — | Plan 1.4 (Económicas) | Técnico: viene del Plan, no de una necesidad |
| RNF-37 | Calidad en uso: efectividad | NEC-01, NEC-05 | Plan 4.2 (Calidad en uso) | (propuesto) |
| RNF-38 | Calidad en uso: productividad | NEC-01, NEC-05 | Plan 4.2 (Calidad en uso) | (propuesto) |
| RNF-39 | Calidad en uso: seguridad (de uso) | NEC-10 | Plan 4.2 (Calidad en uso) | (propuesto) |
| RNF-40 | Calidad en uso: satisfacción | NEC-01, NEC-05 | Plan 4.2 (Calidad en uso) | (propuesto) |
| RNF-41 | Funcionalidad: seguridad | NEC-11 | NIST SP 800-63B-4; CAM-22 | (propuesto) |

## Resultado

- **Necesidades sin requisito:** ninguna. Las 12 tienen al menos un requisito funcional.
- **Requisitos sin ninguna fuente:** ninguno de los 61 funcionales ni de los 41 no funcionales.
- **Requisito funcional sin necesidad:** RF-61, las páginas informativas. Nadie las pidió en el Plan, que además excluía la consulta del menú (1.5.5). Se aceptaron como contenido sin lógica de negocio (CAM-19).
- **Requisitos no funcionales sin necesidad directa:** RNF-10, RNF-18, RNF-20, RNF-22, RNF-24, RNF-25, RNF-26, RNF-31, RNF-33, RNF-34, RNF-36. Son técnicos y salen de las restricciones, de los atributos de calidad o de las prácticas del Plan.
- **Auditoría:** RF-57, RF-58 y la parte de RNF-28 que protege la auditoría vienen de NEC-12. No hay un requisito no funcional dedicado solo a la auditoría.
- **Documentos posteriores al Plan:** RF-01, RF-06, RF-59 y RNF-41 se precisaron después con la guía de NIST SP 800-63B-4 e ISO/IEC 27002 (CAM-20 a CAM-22).
