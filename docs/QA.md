# QA — Echo in Hand / revisión local

> Registro histórico de la revisión del prototipo. Menciona maquetas estáticas, capturas y pruebas de revisión que pertenecen al repositorio de portafolio y no se incluyen aquí; las pruebas de este repositorio están en `tests/` y se describen en el README.

Entorno: servidor HTTP local de `KINETIC_UI_Review`, Chromium con Playwright y Firefox. Las capturas están en `captures/` y muestran la interfaz realmente renderizada. Scripts: `node tests/ui.mjs` y `node tests/extra.mjs` desde esta carpeta; requieren el servidor local y las dependencias instaladas en la raíz del kit.

- Chromium: recorridos ejecutados en 360, 390, 430, 768, 1440 y 1920 px. Se comprobaron mensajes y respuestas fijas, notas, confirmación de tarea, persistencia local, ausencia de desbordamiento del documento y errores de navegador.
- El control de voz se probó como visualización local sin acceso a micrófono. Alternativa informativa con JavaScript desactivado y comprobación móvil básica en Firefox.
- Teclado, reinicio y axe en cuatro vistas y diálogo; pruebas automáticas adicionales en 390 y 1440 sin infracciones detectadas. Esto no certifica accesibilidad ni sustituye lectores de pantalla.
- Una ejecución local llegó a `networkidle` en 746 ms; no es una medición representativa de producción.

Pendientes: WebKit, pruebas con lector de pantalla y dispositivos físicos. Las respuestas son fijas y no existe IA, voz, lectura de archivos ni integración productiva. La revisión visual y cualquier aprobación continúan pendientes.

## Nueva revisión visual · 1 diciembre 2026

`CHROMIUM_PATH=/usr/bin/google-chrome node tests/ui.mjs` aprobó seis anchuras, conversación simulada, notas, tareas, confirmación, fallback sin JS y Firefox móvil. `tests/extra.mjs` pasó teclado, axe y restablecimiento local. No hay servicios de IA ni voz; WebKit, lectores de pantalla y dispositivos físicos siguen pendientes.

La vista de documentos ahora permite seleccionar hasta cinco muestras PDF/TXT de hasta 5 MB y eliminarlas; solo muestra nombre y tamaño hasta recargar. `node tests/documents.mjs` verificó límite, eliminación, recarga sin persistencia y ausencia de solicitudes de subida. No se lee ni analiza el contenido.

Se añadió un ejemplo preescrito con fragmento verificable y enlace al texto ficticio integrado, independiente de los archivos seleccionados. `tests/source-example.mjs` comprobó coincidencia literal, navegación por teclado, foco en la fuente, persistencia, respuesta genérica sin cita inventada, avance al último mensaje, ausencia de solicitudes externas y axe en 390 y 1440; pasó seis anchos y Firefox. El primer análisis detectó un nombre accesible que no incluía el texto visible del botón; se corrigió y se repitió. No hay recuperación de documentos ni lectura de archivos.

## Búsqueda local de TXT · 1 diciembre 2026

Se añadió búsqueda literal sobre muestras TXT UTF-8 seleccionadas explícitamente, solo en memoria; los PDF siguen limitados a nombre y tamaño. `CHROMIUM_PATH=/usr/bin/google-chrome node tests/local-search.mjs` pasó 360/390/430/768/1440/1920 y Firefox móvil: comprobó fragmentos y nombres de origen, búsqueda sensible a mayúsculas, límite de 20 resultados, eliminación, UTF-8 inválido, recarga sin muestras, contenido HTML como texto y ausencia de envíos o solicitudes externas. Axe no detectó incidencias en 390 y 1440. `tests/documents.mjs`, `tests/ui.mjs` y `tests/source-example.mjs` también pasaron. Se inspeccionó el resultado activo en móvil y escritorio y se corrigió la duplicación visual del selector de archivos. El chat continúa con respuestas preescritas y no usa estos documentos; PDF, recuperación semántica, WebKit, lector de pantalla y hardware físico permanecen pendientes.

## PDF y fuente seleccionada · 1 diciembre 2026

Se incorporó PDF.js local para extraer texto seleccionable de muestras PDF y mostrar la página del resultado. El usuario puede llevar un fragmento a la conversación como selección manual en memoria; la respuesta sigue siendo preescrita y no interpreta el documento. `tests/pdf-search.mjs` pasó en Chromium 390 y 1440 y Firefox móvil con PDF ficticios: búsqueda de página, foco, axe en resultados y conversación, descarte de la fuente, limpieza al salir o recargar, límite de páginas, PDF sin texto y cancelación durante la carga del worker. Verificó ausencia de solicitudes externas y que el fragmento no entra en `localStorage`. También se revisaron visualmente las vistas móviles y se corrigió la posición del menú horizontal al cambiar a la conversación. No hay OCR, recuperación semántica, análisis por IA ni prueba de seguridad exhaustiva de PDF arbitrarios.

## WebKit automatizado · 1 diciembre 2026

`tests/webkit-front.mjs` comprobó envío de un mensaje simulado en 390 y 1440 px, ausencia de desbordamiento y errores de página, y axe en 390 sin infracciones automáticas. `tests/webkit-depth.mjs` comprobó una alternativa visible sin JavaScript en 390. El navegador WebKit de Playwright se ejecutó con bibliotecas aisladas en `/tmp`; ver `09-qa/validacion-webkit.md`. Son pruebas puntuales en WebKit automatizado, no una prueba de Safari en dispositivo físico ni una certificación.

En `tests/webkit-depth.mjs` se comprobó además la búsqueda en PDF local, adjuntar un fragmento, ausencia de solicitudes externas y limpieza al recargar en 390 y 1440 px.

## Revisión bilingüe · 1 diciembre 2026

`tests/echo-language.mjs` verificó en español las cuatro vistas en siete anchos de 320 a 1920 px, la navegación móvil, el carácter preescrito y la ausencia de acceso al micrófono; axe automático no detectó infracciones en las cuatro vistas a 390 y 1440 px ni en la confirmación de tarea a 390 px. En Chromium comprobó edición de notas, cancelación y confirmación de tareas, conservación de datos y vista al cambiar de idioma, búsqueda literal en un PDF ficticio, origen con número de página, descarte del fragmento y errores de PDF. También verificó ausencia de solicitudes externas y selector sin JavaScript. Firefox y WebKit automatizados comprobaron conversación, búsqueda TXT y descarte de muestras al cambiar idioma. `tests/test_echo_translation.py` verificó que el documento español se reproduce y rechaza textos o etiquetas sin traducción. Las capturas `captures/spanish-390.webp` y `captures/spanish-1440.webp` muestran la interfaz real. No hay IA, OCR ni análisis de documentos; faltan revisión editorial, lector de pantalla, pruebas físicas y auditoría de archivos arbitrarios.

Tras el ajuste de espaciado se repitieron `tests/ui.mjs` y `tests/echo-language.mjs`. También pasaron `tests/source-example.mjs`, `tests/local-search.mjs` y `tests/pdf-search.mjs` en inglés, `tests/echo-case-links.mjs` para las cuatro fichas equivalentes, `npm run check` sin errores ni avisos, `npm run build` con 94 páginas y `tests/static-build.mjs` sobre la salida compilada. Las portadas se regeneraron desde las capturas locales.

## Frontend Next.js independiente · 1 diciembre 2026

Se inspeccionaron capturas reales en `app-next/evidence/`. Pasaron lint, tipos y compilación con Next.js 16.4.6. `npm audit --audit-level=high` informó cero vulnerabilidades y `npm ci --dry-run` terminó correctamente en la ejecución local. La plantilla CI del subproyecto no se ejecutó en GitHub. La revisión de PDF.js confirmó que `isEvalSupported` no figura en la API de la versión 6.5.438; se corrigió la documentación anterior para no presentar esa opción como protección.

`app-next/tests/domain.mjs` verificó conversaciones, notas, tareas, límites e integridad del estado local. `npm test` sobre la compilación en 4331 comprobó Chromium en siete anchuras (320/360/390/430/768/1440/1920), respuestas preescritas, visualización de voz sin micrófono, notas, confirmación de tareas y cuatro vistas; axe automático no detectó infracciones en vistas y diálogo en 390/1440. El recorrido adicional verificó múltiples conversaciones, texto ficticio con referencia, edición, cancelación de tarea, extracción y búsqueda exacta en TXT/PDF, fuente y página, descarte de muestras y fragmentos, contenido tratado como texto, límites de archivo, error y cancelación de carga del worker. También comprobó almacenamiento bloqueado, datos incompatibles, cambios entre pestañas y fallback sin JavaScript. Firefox y WebKit automatizados recorrieron chat, búsqueda TXT/PDF y cambio de idioma con descarte de muestras. `tests/echo-language.mjs` y `tests/echo-case-links.mjs` volvieron a verificar la propuesta estática y los enlaces de ambas fichas.

No se afirma una revisión exhaustiva de seguridad de PDF arbitrarios ni validación con lector de pantalla, micrófono o hardware físico. No hay IA, OCR, recuperación semántica, cuentas, servicio de voz o backend. La comparación entre pestañas no es atómica. La traducción requiere revisión editorial.

Se repitió el recorrido documental sobre la compilación verificando ausencia de solicitudes distintas de GET y de peticiones externas; no se detectaron envíos de archivos. La compilación estática principal pasó la comprobación de rutas e imágenes en 390/1440 y WebKit, incluida la ausencia de enlaces locales en los casos de demo.
