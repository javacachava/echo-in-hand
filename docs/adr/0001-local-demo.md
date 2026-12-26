# ADR 0001: demostración local explícita con respuestas preescritas

- **Estado:** Aceptada. Describe el prototipo que existe.
- **Fecha:** 2026-12-26

## Contexto

Echo in Hand es un asistente con modelos de lenguaje. Mostrar su interfaz tiene un costo y un riesgo que no tienen otras demostraciones: un modelo real cuesta dinero por cada mensaje, una demostración pública sin control se puede abusar, y una respuesta generada que parezca una cita verificada, sin serlo, sería engañosa. Hacía falta un prototipo que se pudiera revisar, probar y publicar sin claves, sin servidor y sin afirmar nada que no ocurra.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **Respuestas preescritas, todo en el navegador** | Gratis, determinista y comprobable; no hay claves ni datos de nadie en un servidor; no puede inventar citas | No demuestra la calidad de un modelo real |
| Servidor de demostración con un modelo real y límites | Muestra el comportamiento verdadero | Costo, abuso, una clave que proteger y datos de visitantes en un servidor; exige todo lo que el diseño de producción todavía no tiene |
| Modelo local en el navegador | Sin servidor y sin clave | Calidad y peso poco representativos de un producto real, y mucho trabajo ajeno al diseño que se quiere mostrar |

## Decisión

1. **Respuestas preescritas**, almacenadas como tipos (`generic`, `sample-question`, `sample-answer`) que se traducen al mostrarse. No se guarda texto generado, y no se conecta ningún modelo.
2. **La interfaz lo declara.** Marca que las respuestas son preescritas y que no hay inteligencia artificial, y el ejemplo con un fragmento verificable usa un texto ficticio integrado, independiente de los archivos del visitante. Se conservan la marca y la paleta del proyecto.
3. **Los documentos nunca salen del navegador.** Un TXT se decodifica como UTF-8 y un PDF se lee con PDF.js y su worker del mismo origen, bajo demanda. Se desactivan las fuentes externas, WASM, XFA y la carga de recursos desde el worker, y hay límites de cinco archivos de 5 MB, 25 páginas, un millón de caracteres y 15 segundos de lectura. El texto elegido se muestra con su procedencia, y los resultados y los fragmentos viven solo en memoria.
4. **La búsqueda es literal** y distingue mayúsculas. Un fragmento pasa a la conversación solo por una selección manual, y la respuesta preescrita no lo interpreta.
5. **La voz es una visualización.** No pide permisos, no abre el micrófono ni graba.
6. **Las tareas se revisan antes de guardarse.** La creación pasa por un diálogo de confirmación desde el prototipo: es el comportamiento que la versión real exige al servidor ([ADR 0004](0004-herramientas-confirmacion-y-contenido-no-confiable.md)).
7. **El estado se valida con Zod**, lleva un número de revisión y se compara con lo observado en otra pestaña antes de escribir; la comparación no es atómica. Los datos incompatibles no se sobrescriben sin reiniciar.
8. **Política de seguridad de contenido parcial** que limita `connect-src` y `worker-src` al propio origen y a `blob:`, y prohíbe `object-src`. No sustituye una política completa ni una auditoría.

## Consecuencias

- La demostración no prueba la calidad de las respuestas de un modelo; para eso está el diseño documentado y la [hoja de ruta](../ROADMAP.md).
- Las pruebas son deterministas y corren sin red.
- El almacenamiento local no es privado ni seguro: la revisión usa datos ficticios y la interfaz lo advierte.
- Todo lo que el servidor real deberá garantizar (aislamiento entre personas, confirmación en el servidor, cuotas) no existe todavía y no se simula como si existiera.

## Verificación

- Una prueba de extremo a extremo registra todas las solicitudes y comprueba que ninguna va a otro origen ni es distinta de GET.
- Esa prueba sustituye `getUserMedia` por una función que lanza un error y falla si algo la llama, de modo que la visualización de voz no puede pedir el micrófono sin que se note.
- Otras comprobaciones cubren el rechazo de un tipo de archivo no admitido, de un archivo de más de 5 MB, de un texto que no es UTF-8 válido y de un PDF con más de 25 páginas.

## Referencias

- Mozilla, [PDF.js: ejemplos](https://mozilla.github.io/pdf.js/examples/index.html): lectura del texto de un PDF por páginas.
