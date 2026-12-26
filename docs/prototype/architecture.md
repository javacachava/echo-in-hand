# Arquitectura

```mermaid
flowchart LR
  N[Next.js: UI ES/EN] --> U[Conversaciones, notas y tareas de ejemplo]
  U --> S[Estado local validado]
  S --> L[localStorage de este navegador]
  N --> F[TXT y PDF elegidos por el usuario]
  F --> M[Extracción y búsqueda literal en memoria]
  M --> W[Worker PDF.js del mismo origen]
  M --> A[Fragmento elegido manualmente]
```

Las conversaciones, notas y tareas solo son ejemplos. Las respuestas predeterminadas se almacenan como tipos, de modo que se traducen al cambiar idioma; no representan contenido generado ni interpretan archivos. La creación y edición de tareas requiere confirmación. El botón de voz no pide permisos ni abre un micrófono.

Un TXT se decodifica localmente como UTF-8; PDF.js y su worker se cargan al seleccionar un PDF. Se desactivan fuentes externas, WASM, XFA y fetch de recursos desde el worker, y se aplican límites de tamaño, páginas, caracteres y tiempo de lectura. Los resultados y fragmentos viven solo en memoria, se insertan como texto y se descartan al salir. Los archivos no se suben ni persisten. `connect-src` y `worker-src` limitan conexiones al origen propio o blobs: no es una política CSP completa ni sustituye una auditoría de seguridad para PDF arbitrarios.

El estado local se valida con Zod. La revisión entre pestañas compara lo observado antes de escribir, pero no es atómica y no garantiza concurrencia ni privacidad. Los datos incompatibles no se sobreescriben automáticamente. No hay backend, aislamiento por usuario, voz real, citas generadas ni API de IA.
