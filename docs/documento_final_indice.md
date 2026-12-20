# Índice del documento técnico final

Índice del documento de Word que integra todo el proyecto. Indica de dónde sale cada sección y qué falta para armarla. Sigue los componentes y entregables que pide la plantilla del segundo parcial.

## Cómo armarlo
- Los diagramas están en [uml/](uml/) en `.png`, listos para insertar en Word.
- Las tablas con 8 columnas o más necesitan la página en horizontal.
- El ER de [modelo_datos.md](modelo_datos.md) y los esquemas de [arquitectura.md](arquitectura.md) y de [wireframes.md](wireframes.md) están en Mermaid: se exportan como imagen desde el editor o desde GitHub. DC-01 puede reemplazar al ER.
- Los enlaces entre archivos se cambian por referencias a secciones o anexos.

## Índice

| # | Sección | Sale de | Cómo usarlo |
|---|---|---|---|
| — | Portada, integrantes y docente | Plan, portada; [alcance_v4.md](../alcance_v4.md), encabezado y 15.4 | Copiar |
| **1** | **Evolución del proyecto** | | |
| 1.1 | Problema y contexto | Plan, 1.1 a 1.3 | Resumir en una página |
| 1.2 | Del primer al segundo parcial | [gestion_cambios.md](gestion_cambios.md), registro | Resumir los 5 cambios principales |
| 1.3 | Alcance total y versión implementada | [srs_29148.md](srs_29148.md), 1.2 | Copiar |
| **2** | **Ingeniería de Requisitos** (ISO/IEC/IEEE 29148) | | |
| 2.1 | Interesados y necesidades | [srs_29148.md](srs_29148.md), 2.3 | Copiar |
| 2.2 | Contexto, límites, restricciones y supuestos | [srs_29148.md](srs_29148.md), 2.5 y 2.6 | Copiar |
| 2.3 | Requisitos funcionales | [srs_29148.md](srs_29148.md), 3.1 | Copiar, en horizontal |
| 2.4 | Requisitos no funcionales | [srs_29148.md](srs_29148.md), 3.2 | Copiar, en horizontal |
| 2.5 | Reglas de negocio | [srs_29148.md](srs_29148.md), 3.3 | Copiar |
| 2.6 | Fuente de cada requisito | [fuentes_requisitos.md](fuentes_requisitos.md) | Anexo |
| 2.7 | Verificación y validación, con el acta | [srs_29148.md](srs_29148.md), 4 y 5 | Copiar; completar el acta |
| **3** | **Modelado de requisitos** | | |
| 3.1 | Historias de usuario | [historias_usuario.md](historias_usuario.md) | Resumen en el texto; detalle como anexo |
| 3.2 | Actores y diagramas de casos de uso | [casos_uso.md](casos_uso.md); `casos_uso_cliente.png`, `casos_uso_personal.png` | Copiar |
| 3.3 | Especificación de casos de uso | [casos_uso.md](casos_uso.md) | CU-04, CU-06, CU-07 y CU-14 en el texto; los demás como anexo |
| 3.4 | Estados de una reserva | [casos_uso.md](casos_uso.md); `estados_reserva.png` | Copiar |
| **4** | **Arquitectura** | | |
| 4.1 | Componentes y decisiones | [arquitectura.md](arquitectura.md) | Copiar |
| 4.2 | Integración de la web y la app | [diseno.md](diseno.md), "Por qué cada función está donde está" | Copiar |
| 4.3 | Contratos de las API | [alcance_v4.md](../alcance_v4.md), 11 | Anexo |
| **5** | **Diseño** | | |
| 5.1 | Principios de diseño | [diseno.md](diseno.md) | Copiar |
| 5.2 | Clases y responsabilidades | [diseno.md](diseno.md); `dc01_dominio.png` a `dc04_app.png` | DC-01, DC-02d y DC-04 en el texto; los demás como anexo |
| 5.3 | Secuencias | [diseno.md](diseno.md); `ds01_reservar.png` a `ds07_parametro.png` | Copiar las siete |
| 5.4 | Modelo de datos | [modelo_datos.md](modelo_datos.md) | Diagrama en el texto; diccionario como anexo |
| 5.5 | Interfaces web y móvil | [wireframes.md](wireframes.md); [capturas_app](capturas_app) | Elegir 4 pantallas de la web y 4 de la app |
| 5.6 | Usabilidad y experiencia de usuario | [diseno.md](diseno.md) | Copiar |
| **6** | **Aplicaciones** | | |
| 6.1 | Aplicación web | [manual_usuario.md](manual_usuario.md); [revision_web.md](revision_web.md) | Resumir, con capturas |
| 6.2 | Aplicación móvil | [manual_usuario.md](manual_usuario.md); [revision_app.md](revision_app.md) | Resumir, con capturas |
| 6.3 | Código, instalación y respaldo | [README.md](../README.md); [respaldo.md](respaldo.md) | Enlace al repositorio y anexo |
| 6.4 | Herramientas utilizadas | [README.md](../README.md), requisitos; [gestion_cambios.md](gestion_cambios.md), DEC-18 y CAM-26 | Escribir una sección breve: lenguajes, base de datos, control de versiones y pruebas; para qué se usó Claude Code y cómo revisó el equipo su trabajo |
| **7** | **Pruebas y calidad** | | |
| 7.1 | Casos de prueba y resultados | [pruebas.md](pruebas.md) | Copiar, en horizontal |
| 7.2 | Calidad según ISO/IEC 9126 | [trazabilidad_iso9126.md](trazabilidad_iso9126.md) | Resumir; matriz como anexo |
| 7.3 | Mediciones | [mediciones.md](mediciones.md) | Resumir |
| 7.4 | Prueba con personas | [guion_pruebas_usuarios.md](guion_pruebas_usuarios.md) | Pendiente de los resultados |
| **8** | **Trazabilidad integral** | [trazabilidad_integral.md](trazabilidad_integral.md) | Copiar, en horizontal |
| **9** | **Gestión de cambios** | | |
| 9.1 | Registro de cambios | [gestion_cambios.md](gestion_cambios.md) | Copiar, en horizontal |
| 9.2 | Bitácora de decisiones | [gestion_cambios.md](gestion_cambios.md) | Copiar |
| 9.3 | Hallazgos del proceso | [gestion_cambios.md](gestion_cambios.md) | Copiar |
| **10** | **Conclusiones** | Por escribir | Entre los cinco: qué se logró, qué faltó y qué se aprendió |
| — | Referencias | [srs_29148.md](srs_29148.md), 1.4 | Pasar al formato que pida el docente |

## Entregables de la plantilla

| Entregable | Dónde está |
|---|---|
| 1. Documento técnico integrado | Por armar con este índice |
| 2. Especificación de requisitos | [srs_29148.md](srs_29148.md) |
| 3. Aplicación web | `frontend/web` |
| 4. Aplicación móvil | `frontend/mobile` y su APK |
| 5. Código fuente | El repositorio |
| 6. Backend y base de datos | `backend/api-web`, `backend/api-mobile` y `backend/schemas` |
| 7. Matriz de trazabilidad integral | [trazabilidad_integral.md](trazabilidad_integral.md) |
| 8. Evidencias de pruebas | [pruebas.md](pruebas.md) y [trazabilidad_iso9126.md](trazabilidad_iso9126.md) |
| 9. Sustentación y demostración | [guion_sustentacion.md](guion_sustentacion.md) |

## Qué falta antes de entregarlo

- [ ] Completar el acta de validación ([srs_29148.md](srs_29148.md), 5.3).
- [ ] Pasar al Plan el texto preparado en [gestion_cambios.md](gestion_cambios.md).
- [ ] Hacer la prueba con personas, o decidir qué se pone en su lugar.
- [ ] Poner las fechas de las versiones 1.0 y 2.0 del alcance, si el equipo las tiene.
- [ ] Escribir "Herramientas utilizadas" (6.4) y las conclusiones (10).
