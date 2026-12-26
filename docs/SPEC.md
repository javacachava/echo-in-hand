# Especificación del producto: Echo in Hand — Asistente IA

> Extracto del plan maestro. Describe la versión de producción objetivo. El prototipo implementa solo una parte; consulte la sección *Estado* del README.

**Slug:** `echo-in-hand`. **MVP:** asistente de documentos y tareas con voz opcional, memoria editable y acciones confirmadas.

- Chat streaming, hilos, carga PDF/texto hasta 5 MB, recuperación de fragmentos con referencia al documento, memoria explícita editable/borrable, tareas CRUD, voz push-to-talk o sesión Realtime iniciada por usuario, modo demo simulado. Si no existe soporte suficiente en documentos, decirlo; no inventar citas.
- Arquitectura: Next.js/TS UI y BFF OIDC; Python FastAPI; PostgreSQL + pgvector; almacenamiento privado; extracción con parser PDF seguro, procesamiento limitado; OpenAI Responses API para texto/tools, Realtime mediante WebRTC y credenciales efímeras emitidas por servidor. Sin claves permanentes en browser. Las herramientas son schemas cerrados: buscar documentos, listar tareas, proponer crear tarea; creación solo tras confirmación validada por servidor. Tratar texto de archivos como datos no instrucciones.
- Datos: User, Conversation, Message, Document, Chunk, Memory, Task, ToolProposal, UsageEvent. Filtrar retrieval por dueño; registrar consumo sin volcar contenido sensible a logs. Configurar modelo, tokens, presupuesto y cuota. Por defecto demo sin facturación: fixtures y respuestas claramente etiquetadas; modo real solo habilitado por operador.
- Identidad: `#161B30`, `#B8C8FF`, `#748BD9`, `#EDF0FF`; Geist. Símbolo de onda circular; chat limpio, visualizador de voz, estado de micrófono evidente. Sin grabación automática. (Desde el 24 de diciembre de 2026 la app publicada usa una identidad de niebla y anillos de eco con Bricolage Grotesque y Newsreader; ver `DESIGN-SYSTEM.md`.)
- Aceptación: cargar documento de prueba, respuesta con fragmento comprobable, proponer y confirmar tarea, negar acción sin confirmación, borrar memoria/documento y chunks asociados, límite de uso funciona, otro usuario no accede a datos; modo voz prueba permisos y detención de micrófono.
- Excluye: asesoramiento profesional autónomo, correo/calendario real, ejecución de código, agentes sin supervisión, memoria implícita permanente.



