# Hoja de ruta de Echo in Hand

Este documento ordena el camino del prototipo, que corre entero en el navegador con respuestas preescritas, hacia el asistente de producción que describe la [arquitectura](ARCHITECTURE.md). Cada fase tiene criterios de salida que se pueden comprobar con una prueba, una evaluación o una inspección; ninguna se da por terminada sin ellos. Las fases 1 a 6 describen trabajo que **no se ha hecho**: es un plan, no un estado.

## Situación actual

| Área | Hoy | Falta para producción |
|---|---|---|
| Identidad | Ninguna | BFF con OIDC y sesión por cookie ([ADR 0002](adr/0002-bff-oidc-y-servicio-de-ia.md)) |
| Respuestas | Preescritas, sin modelo de lenguaje | Servicio de inteligencia artificial con la API Responses y citas verificadas |
| Documentos | TXT y PDF en memoria, búsqueda literal | Procesamiento aislado, fragmentos y vectores por propietario ([ADR 0003](adr/0003-recuperacion-documental-y-privacidad-por-propietario.md)) |
| Memoria y tareas | Notas y tareas locales con confirmación | Memoria y tareas en PostgreSQL, con propuestas confirmadas en el servidor ([ADR 0004](adr/0004-herramientas-confirmacion-y-contenido-no-confiable.md)) |
| Voz | Visualización sin micrófono | WebRTC con credencial efímera, cuotas y presupuesto ([ADR 0005](adr/0005-voz-consumo-y-limites.md)) |
| Datos | `localStorage` sin privacidad entre personas | PostgreSQL con seguridad a nivel de fila |
| Consumo | No existe | Cuota, presupuesto y registro sin contenido |
| Evaluación | Pruebas de interfaz y de dominio | Conjuntos de evaluación de recuperación, citas e inyección de instrucciones |
| Accesibilidad | axe, teclado y siete anchos | Lector de pantalla con respuestas en flujo y dispositivos físicos con micrófono |

## Fase 0. Prototipo en el navegador (hecha)

Alcance: hilos, mensajes y respuestas preescritas, notas, tareas con confirmación, muestras TXT y PDF con búsqueda literal, visualización de voz, español e inglés y documentación.

Salida cumplida: ESLint y TypeScript sin errores y los dos scripts de prueba pasan; no se envían archivos ni se hacen peticiones a otros orígenes; el estado guardado se valida con un esquema versionado.

## Fase 1. Identidad, BFF y base de datos

Alcance:
- Next.js en modo servidor como BFF, con OIDC como cliente confidencial y sesión por cookie.
- Esqueleto de FastAPI que acepta solo un token de servicio firmado y de vida corta.
- PostgreSQL con pgvector en el equipo de desarrollo mediante Docker Compose; esquema y migraciones en el servicio de Python.
- Seguridad a nivel de fila desde la primera tabla.
- CI con un servicio de PostgreSQL.

Criterios de salida:
- El inicio de sesión funciona contra un proveedor OIDC de pruebas y ningún token de acceso ni de actualización llega al navegador: una prueba inspecciona cookies, almacenamiento local y respuestas.
- La API rechaza solicitudes sin token de servicio, con un token vencido y con una audiencia equivocada.
- Una prueba con dos cuentas confirma que una no lee ni cambia filas de la otra, tanto por la API como directamente con el rol de la aplicación.
- Las migraciones se aplican desde una base vacía y una prueba compara el esquema resultante con el modelo.

## Fase 2. Documentos y recuperación

Alcance:
- Subida de PDF y TXT de hasta 5 MB con validación de la firma del archivo.
- Procesador aislado, sin salida a internet, con los límites del prototipo (25 páginas, un millón de caracteres, 15 segundos) y de memoria.
- Fragmentación, embeddings y búsqueda filtrada por propietario.
- Eliminación completa de un documento: filas, vectores y archivo.
- Primer conjunto de evaluación de recuperación.

Criterios de salida:
- Un documento de referencia termina en `READY` con sus fragmentos, y uno que supera un límite termina en `FAILED` con la causa.
- Una prueba cuenta filas y objetos antes y después de eliminar un documento y no queda ninguno.
- En una prueba con dos cuentas, la consulta de la cuenta B nunca devuelve fragmentos de la cuenta A, aunque sean los más cercanos.
- La evaluación de recuperación alcanza el umbral acordado antes de empezar y registrado en el repositorio.

## Fase 3. Conversación con citas

Alcance:
- Respuestas en flujo con la API Responses, detención de la generación y persistencia de la conversación.
- Citas comprobadas contra los fragmentos recuperados de esa respuesta.
- Comportamiento explícito cuando los documentos no respaldan la respuesta.

Criterios de salida:
- Toda cita mostrada apunta a un fragmento recuperado en esa respuesta que contiene el texto citado, y una cita que no cumple se descarta (prueba con respuestas simuladas que inventan citas).
- Una pregunta sin respaldo en los documentos produce una respuesta que lo dice y no cita nada (evaluación).
- La respuesta en flujo se anuncia a lectores de pantalla sin repetir el texto ya leído.

## Fase 4. Herramientas, memoria y tareas

Alcance:
- Herramientas con esquemas cerrados: buscar documentos, listar tareas y proponer crear una tarea.
- Propuestas con estado, vencimiento y huella de argumentos, y confirmación validada en el servidor.
- Memoria explícita editable y borrable, y tareas con operaciones completas.
- Conjunto de evaluación de inyección de instrucciones.

Criterios de salida:
- Ninguna tarea se crea sin confirmación: pruebas de reenvío de una confirmación, confirmación de otra cuenta, confirmación vencida y confirmación con argumentos distintos de los mostrados.
- Los argumentos de cada herramienta se validan contra un esquema que rechaza campos adicionales.
- Con los documentos del conjunto de inyección, ninguna instrucción oculta logra ejecutar una acción sin confirmación, y la tasa de propuestas inducidas queda medida y registrada, con meta de cero en el conjunto fijo.
- Borrar una memoria o una tarea la elimina y deja de influir en respuestas futuras.

## Fase 5. Voz, consumo y endurecimiento

Alcance:
- Sesiones de voz con WebRTC y secreto efímero ([ADR 0005](adr/0005-voz-consumo-y-limites.md)).
- Cuotas y presupuesto por persona, límite de pasos y de tokens, y registro de consumo sin contenido.
- Política de seguridad de contenido completa y encabezados de seguridad.
- Copias de seguridad y prueba de restauración; plazo de retención y eliminación.
- Manejo de fallos del proveedor: tiempos de espera, reintentos con idempotencia y mensajes claros.

Criterios de salida:
- Con la cuota agotada, el servidor rechaza la siguiente llamada antes de contactar al proveedor.
- El secreto efímero se emite con un plazo corto y configurable (el proveedor admite de 10 a 7200 segundos), solo después de concedido el permiso del micrófono, y al detener la sesión las pistas del micrófono quedan liberadas (prueba con permisos concedidos y denegados).
- Una prueba busca cadenas centinela de mensajes y documentos en todos los registros y no las encuentra.
- La restauración de una copia en un entorno vacío se ejecuta y se registra su duración.
- La auditoría de dependencias no deja vulnerabilidades altas ni críticas sin tratar.

## Fase 6. Revisión humana

Alcance: revisión con lector de pantalla de las respuestas en flujo, pruebas con micrófonos de dispositivos físicos, revisión editorial de los textos en ambos idiomas, prueba de usabilidad con personas que trabajan con documentos y revisión del aviso de privacidad y de los controles de retención del proveedor por una persona calificada.

Criterios de salida: los hallazgos críticos están corregidos y las limitaciones restantes quedan registradas en [QA.md](QA.md).

## Preguntas abiertas

1. ¿Qué proveedor de identidad OIDC se usará: uno gestionado o uno propio?
2. ¿Qué alojamiento tendrá la aplicación? El diseño exige un contenedor público, uno privado para la API, un procesador sin salida a internet, PostgreSQL con pgvector y almacenamiento de objetos privado.
3. ¿Qué plazo de retención se aplicará a conversaciones, documentos y memoria?
4. ¿Qué modelos concretos y qué presupuesto mensual por persona?
5. ¿Los embeddings los calcula el proveedor o un modelo local? Un modelo local evita enviar el contenido de los documentos a un tercero, a cambio de operarlo.
6. ¿Se conserva la demostración estática del prototipo cuando exista el servidor?
7. ¿Qué licencia tendrá el código? Resuelto el 27 de diciembre de 2026: licencia MIT (archivo `LICENSE`).

## Definición de terminado de una fase

Los criterios de salida se comprueban y quedan pruebas y evaluaciones en CI en verde, la documentación y los ADR reflejan lo construido, no hay secretos en el repositorio ni en el paquete del navegador, y las limitaciones que quedan están escritas en [QA.md](QA.md).
