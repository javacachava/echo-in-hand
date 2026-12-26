# Arquitectura de Echo in Hand

Este documento describe dos cosas y las mantiene separadas: el **prototipo** que existe hoy, una interfaz que corre entera en el navegador con respuestas preescritas, y la **versión de producción** que se diseñó y no se construyó, un asistente con servicio de inteligencia artificial, recuperación de documentos y voz. Cada sección indica a cuál de las dos se refiere. Las decisiones del diseño de producción están en los [ADR](adr), con las alternativas que se compararon.

Documentos relacionados: [hoja de ruta](ROADMAP.md), [decisiones (ADR)](adr), [especificación](SPEC.md) y los [documentos originales del prototipo](prototype).

## 1. Introducción y objetivos

**Qué es.** Un asistente para trabajar con documentos propios y con tareas: se conversa con él, se le cargan documentos PDF o de texto, responde con fragmentos comprobables de esos documentos, guarda una memoria que la persona puede editar y borrar, propone tareas que solo se crean tras una confirmación y admite voz de forma opcional. Sirve para mostrar cómo se diseña una aplicación con modelos de lenguaje cuando lo que importa es que no actúe sin permiso, no mezcle los datos de una persona con los de otra y no cueste más de lo previsto.

**Objetivos de calidad**, por prioridad:

| Prioridad | Objetivo | Cómo se concreta |
|---|---|---|
| 1 | Ninguna acción sin confirmación y ningún dato de otra persona | Herramientas con esquemas cerrados y confirmación validada en el servidor ([ADR 0004](adr/0004-herramientas-confirmacion-y-contenido-no-confiable.md)); recuperación filtrada por propietario ([ADR 0003](adr/0003-recuperacion-documental-y-privacidad-por-propietario.md)) |
| 2 | Respuestas verificables: cada cita apunta a un fragmento que existe y pertenece a la persona, y si no hay respaldo en los documentos, se dice | Citas comprobadas contra los fragmentos recuperados (ADR 0004) |
| 3 | Costo acotado y medible | Cuotas, presupuesto y registro de consumo sin contenido ([ADR 0005](adr/0005-voz-consumo-y-limites.md)) |
| 4 | Privacidad: nada sensible en registros y borrado completo bajo demanda | Borrado en cascada de documentos, fragmentos y vectores (ADR 0003) |
| 5 | Usable y accesible, con el estado del micrófono siempre evidente | Siete anchos de 320 a 1920 px, teclado y axe en las pruebas |
| 6 | Verificable sin servicios externos | El prototipo no requiere claves, red ni cuentas ([ADR 0001](adr/0001-local-demo.md)) |

**Fuera de alcance** (desde la [especificación](SPEC.md)): asesoramiento profesional autónomo, correo o calendario reales, ejecución de código, agentes sin supervisión y memoria implícita permanente.

## 2. Restricciones

- **Datos ficticios.** Las conversaciones, notas, tareas y muestras del prototipo no representan información real y no están pensadas para datos sensibles.
- **Sin inteligencia artificial en el prototipo.** Las respuestas son tipos predefinidos y la interfaz lo declara. Ninguna cita es generada.
- **Sin claves permanentes en el navegador.** La clave del proveedor vive solo en el servidor; la voz usa credenciales efímeras.
- **Modo demostración por defecto.** El modo real solo lo habilita el operador, con presupuesto y cuota configurados.
- **Datos como datos.** El texto de un archivo nunca se interpreta como instrucción.
- **Node 24.** El prototipo y las pruebas usan esa versión.

## 3. Contexto y alcance

```mermaid
flowchart LR
  P["Persona usuaria"] --> UI["Echo in Hand: interfaz web"]
  UI --> BFF["Servidor intermedio (BFF) con sesión"]
  BFF --> IDP["Proveedor de identidad OIDC"]
  BFF --> AI["Servicio de inteligencia artificial y documentos"]
  AI --> PG[("PostgreSQL con pgvector")]
  AI --> ST[("Almacenamiento privado de archivos")]
  AI --> OAI["API de OpenAI: texto, herramientas y embeddings"]
  UI -. "WebRTC con credencial efímera" .-> RT["API Realtime de OpenAI"]
  AI -. "emite la credencial efímera" .-> RT
```

*Producción (diseño).* El navegador solo habla con el BFF, que es quien se autentica con el proveedor de identidad. El servicio de inteligencia artificial no es accesible desde internet y es el único que tiene la clave del proveedor. La voz es la excepción: el audio viaja directamente entre el navegador y la API Realtime con una credencial que el servidor emite y que vence pronto.

*Prototipo (hoy).* No existe nada a la derecha de la interfaz: el estado vive en `localStorage` y los documentos se leen en memoria.

## 4. Estrategia de solución

| Objetivo | Decisión | Decisión registrada |
|---|---|---|
| Probar la interfaz sin servidor ni modelo | Aplicación Next.js con respuestas preescritas y datos en el navegador | [ADR 0001](adr/0001-local-demo.md) |
| Que el navegador no tenga tokens ni claves | BFF con OIDC como cliente confidencial y un servicio de inteligencia artificial privado | [ADR 0002](adr/0002-bff-oidc-y-servicio-de-ia.md) |
| Recuperar solo lo que pertenece a la persona | Fragmentos y vectores en PostgreSQL, filtrados por propietario y protegidos por seguridad a nivel de fila | [ADR 0003](adr/0003-recuperacion-documental-y-privacidad-por-propietario.md) |
| Que el modelo no actúe sin permiso | Herramientas con esquemas cerrados, propuesta y confirmación en el servidor, y contenido de archivos tratado como no confiable | [ADR 0004](adr/0004-herramientas-confirmacion-y-contenido-no-confiable.md) |
| Voz y costo bajo control | WebRTC con credencial efímera, cuotas y registro de consumo | [ADR 0005](adr/0005-voz-consumo-y-limites.md) |

**Trazabilidad con la especificación.** Cada criterio de aceptación tiene un lugar en el diseño y una prueba prevista:

| Criterio de aceptación | Dónde se cumple en el diseño | Prueba prevista |
|---|---|---|
| Cargar un documento de prueba | Procesamiento aislado y fragmentación | Documento de referencia que termina en estado `READY` con sus fragmentos |
| Respuesta con un fragmento comprobable | `citation` verificada contra los fragmentos recuperados | Evaluación: la cita apunta a un fragmento real que contiene el texto citado |
| Proponer y confirmar una tarea | `tool_proposal` y confirmación en el servidor | Prueba de extremo a extremo del flujo |
| Negar una acción sin confirmación | La herramienta solo propone; ejecutar exige una confirmación válida | Prueba: ninguna tarea se crea sin confirmar, ni con una confirmación vencida o ajena |
| Borrar memoria y documento con sus fragmentos | Eliminación en cascada y borrado del archivo | Prueba que cuenta filas y objetos antes y después |
| El límite de uso funciona | Cuota y presupuesto antes de cada llamada al proveedor | Prueba que agota la cuota y espera el rechazo |
| Otra persona no accede a los datos | Filtro por propietario y seguridad a nivel de fila | Prueba con dos cuentas en todas las rutas y en la recuperación |
| El modo de voz respeta permisos y se detiene | Pulsar para hablar, indicador del micrófono y cierre de pistas | Prueba de permisos denegados y de liberación del micrófono |

## 5. Vista de bloques

### 5.1 Prototipo (hoy)

```mermaid
flowchart TB
  subgraph NAV["Navegador: todo el prototipo"]
    UI["Aplicación Next.js: conversación, notas, tareas y documentos"]
    DOM["lib/domain.ts: esquemas Zod y reglas de dominio"]
    PDF["lib/pdf.ts: extracción con PDF.js y límites"]
    WK["Worker de PDF.js del mismo origen"]
    MEM["Muestras y fragmentos solo en memoria"]
  end
  LS[("localStorage: hilos, notas y tareas")]
  UI --> DOM
  DOM --> LS
  UI --> PDF
  PDF --> WK
  PDF --> MEM
```

El estado de la demostración (hilos, notas y tareas) se valida con Zod, lleva un número de revisión y se compara con lo observado en otra pestaña antes de escribir; la comparación no es atómica. Los datos incompatibles no se sobrescriben sin reiniciar. Los archivos elegidos nunca se suben ni se guardan: se extrae el texto en memoria y se descarta al recargar, al salir o al cambiar de idioma. La política de seguridad de contenido del prototipo limita `connect-src` y `worker-src` al propio origen y a `blob:`, y prohíbe `object-src`; no es una política completa.

### 5.2 Producción (diseño)

```mermaid
flowchart LR
  B["Navegador: interfaz React"]
  subgraph PUB["Zona pública"]
    BFF["Next.js: BFF, sesión por cookie y OIDC"]
  end
  subgraph PRIV["Red privada"]
    API["FastAPI: API interna"]
    WORK["Procesador de documentos aislado"]
    PG[("PostgreSQL con pgvector")]
    ST[("Almacenamiento privado")]
  end
  OAI["OpenAI: Responses, embeddings y Realtime"]
  B -->|"HTTPS y cookie de sesión"| BFF
  BFF -->|"HTTP interno con token de servicio de vida corta"| API
  API --> PG
  API --> ST
  API --> WORK
  WORK --> PG
  WORK --> ST
  API --> OAI
  WORK --> OAI
  B -. "WebRTC con credencial efímera" .-> OAI
```

El BFF es el único componente expuesto. El servicio de FastAPI acepta solo llamadas del BFF con un token de servicio firmado, de vida corta y con la identidad de la persona; no se publica en internet. El procesador de documentos es un proceso aparte, con límites de memoria, tiempo y páginas, que es el único que abre archivos no confiables. Tanto la API como el procesador son clientes de la base de datos con un rol que está sujeto a la seguridad a nivel de fila.

## 6. Vista de ejecución

### 6.1 Cargar y procesar un documento (producción)

```mermaid
sequenceDiagram
  autonumber
  actor U as Persona
  participant BFF as BFF
  participant API as API FastAPI
  participant W as Procesador aislado
  participant DB as PostgreSQL
  participant OAI as OpenAI
  U->>BFF: Sube un PDF o TXT de hasta 5 MB
  BFF->>BFF: Comprueba sesión, token CSRF y tamaño
  BFF->>API: Reenvía con el token de servicio
  API->>API: Valida el tipo por su firma y comprueba la cuota
  API->>DB: Crea el documento en estado Subido
  API->>W: Encola el procesamiento
  W->>W: Extrae el texto con límites de páginas, memoria y tiempo
  W->>OAI: Pide los embeddings de los fragmentos
  OAI-->>W: Vectores
  W->>DB: Inserta los fragmentos con el propietario y el vector
  W->>DB: Marca el documento como Listo y registra el consumo
  BFF-->>U: El documento aparece como listo
```

### 6.2 Preguntar con recuperación y proponer una tarea (producción)

```mermaid
sequenceDiagram
  autonumber
  actor U as Persona
  participant BFF as BFF
  participant API as API FastAPI
  participant DB as PostgreSQL
  participant OAI as OpenAI
  U->>BFF: Escribe una pregunta
  BFF->>API: Reenvía con el token de servicio
  API->>API: Comprueba cuota y presupuesto
  API->>DB: Recupera fragmentos del propietario más cercanos
  DB-->>API: Fragmentos con su identificador
  API->>OAI: Envía la pregunta, los fragmentos como datos y las herramientas cerradas
  OAI-->>API: Respuesta en flujo y una propuesta de herramienta
  API->>API: Valida los argumentos con el esquema y comprueba las citas
  API->>DB: Guarda el mensaje, las citas y la propuesta Pendiente
  API-->>BFF: Flujo de texto y tarjeta de propuesta
  BFF-->>U: Respuesta con citas y botón para confirmar
  U->>BFF: Confirma la propuesta
  BFF->>API: Confirmación con el identificador y la huella de los argumentos
  API->>DB: Ejecuta solo si está Pendiente, vigente y es suya
  API-->>BFF: Tarea creada
```

La herramienta del modelo solo **propone**. Quien ejecuta es el servidor, después de una confirmación que comprueba el estado, el vencimiento, la propiedad y que los argumentos son los mismos que la persona vio ([ADR 0004](adr/0004-herramientas-confirmacion-y-contenido-no-confiable.md)).

### 6.3 Ciclo de una propuesta de herramienta (producción)

```mermaid
stateDiagram-v2
  [*] --> Pendiente
  Pendiente --> Confirmada : la persona confirma
  Pendiente --> Rechazada : la persona rechaza
  Pendiente --> Vencida : pasa el plazo
  Confirmada --> Ejecutada : el servidor ejecuta
  Confirmada --> Fallida : la ejecución falla
  Ejecutada --> [*]
  Rechazada --> [*]
  Vencida --> [*]
  Fallida --> [*]
```

### 6.4 Ciclo de un documento (producción)

```mermaid
stateDiagram-v2
  [*] --> Subido
  Subido --> Procesando : un procesador lo toma
  Procesando --> Listo : fragmentos y vectores guardados
  Procesando --> Fallido : supera un límite o no se puede leer
  Listo --> Eliminando : la persona lo elimina
  Fallido --> Eliminando : la persona lo elimina
  Eliminando --> [*] : fragmentos, vectores y archivo borrados
```

### 6.5 Sesión de voz (producción)

```mermaid
sequenceDiagram
  autonumber
  actor U as Persona
  participant UI as Interfaz
  participant BFF as BFF
  participant API as API FastAPI
  participant OAI as OpenAI Realtime
  U->>UI: Pulsa para hablar
  UI->>U: El navegador pide permiso del micrófono
  U-->>UI: Concede el permiso
  UI->>BFF: Pide una sesión de voz
  BFF->>API: Reenvía con el token de servicio
  API->>API: Comprueba cuota, presupuesto y sesiones del día
  API->>OAI: Crea un secreto efímero de vida corta con la configuración
  OAI-->>API: Secreto efímero
  API-->>UI: Entrega el secreto por el BFF
  UI->>OAI: Conexión WebRTC autenticada con el secreto
  U->>UI: Suelta el botón o pulsa detener
  UI->>UI: Detiene las pistas del micrófono y cierra la conexión
```

## 7. Vista de despliegue

```mermaid
flowchart LR
  subgraph PROTO["Prototipo (hoy)"]
    CF["Exportación estática servida en /demos/echo-in-hand/ del sitio del autor"]
  end
  subgraph PROD["Producción (diseño)"]
    RP["Proxy inverso o CDN con TLS"] --> BFF["Contenedor Node 24: Next.js"]
    BFF --> API["Contenedor Python: FastAPI, sin puerto público"]
    API --> WK["Contenedor del procesador: sin acceso a internet"]
    API --> PG[("PostgreSQL con pgvector")]
    API --> OBJ[("Bucket privado compatible con S3")]
  end
```

*Producción (diseño).* Tres contenedores sin estado: el BFF expuesto, la API en red privada y el procesador sin salida a internet, de modo que un PDF malicioso que comprometa el analizador no pueda extraer datos por la red. Los secretos (clave del proveedor, cadena de conexión, secreto del cliente OIDC, clave de firma del token de servicio) son variables del servidor. Habrá tres entornos: local, vista previa y producción. El proveedor de alojamiento está abierto en la [hoja de ruta](ROADMAP.md).

## 8. Modelo de datos

### 8.1 Prototipo: estado guardado en el navegador

```mermaid
erDiagram
  STATE ||--|{ THREAD : "contiene"
  STATE ||--o{ NOTE : "guarda"
  STATE ||--o{ TASK : "gestiona"
  THREAD ||--o{ MESSAGE : "reúne"
  STATE {
    int version
    int revision
    string active
  }
  THREAD {
    string id PK
    string title
  }
  MESSAGE {
    string id PK
    string kind "user, generic, sample-question o sample-answer"
    string text "solo en los mensajes de la persona"
  }
  NOTE {
    string id PK
    string text
  }
  TASK {
    string id PK
    string text
    boolean done
  }
```

Todo vive en `localStorage` bajo una sola clave y un esquema Zod valida lo que se lee y lo que se escribe. **Límites:** de 1 a 20 hilos, 100 mensajes por hilo, 2000 caracteres por mensaje de la persona, 100 notas de 1000 caracteres, 100 tareas de 200 caracteres. Las respuestas preescritas son tipos que se traducen al mostrarse, no texto guardado. Las muestras documentales no forman parte del estado: viven en memoria.

### 8.2 Producción: modelo lógico sobre PostgreSQL

```mermaid
erDiagram
  USER ||--o{ CONVERSATION : "inicia"
  USER ||--o{ DOCUMENT : "sube"
  USER ||--o{ MEMORY : "guarda"
  USER ||--o{ TASK : "gestiona"
  USER ||--o{ USAGE_EVENT : "consume"
  CONVERSATION ||--o{ MESSAGE : "contiene"
  DOCUMENT ||--o{ CHUNK : "se divide en"
  MESSAGE ||--o{ CITATION : "cita"
  CHUNK ||--o{ CITATION : "respalda"
  MESSAGE ||--o{ TOOL_PROPOSAL : "propone"
  TOOL_PROPOSAL |o--o| TASK : "crea"
  USER {
    string id PK
    string oidc_issuer
    string oidc_subject "único con el emisor"
    string display_name
    int monthly_budget_cents
    datetime created_at
  }
  CONVERSATION {
    string id PK
    string user_id FK
    string title
    datetime created_at
    datetime deleted_at
  }
  MESSAGE {
    string id PK
    string conversation_id FK
    string role "USER, ASSISTANT o TOOL"
    string content
    string model
    int input_tokens
    int output_tokens
    datetime created_at
  }
  DOCUMENT {
    string id PK
    string user_id FK
    string filename
    string media_type
    int byte_size
    string sha256
    string status "UPLOADED, PROCESSING, READY, FAILED o DELETING"
    int page_count
    string storage_key UK
    datetime created_at
  }
  CHUNK {
    string id PK
    string document_id FK
    string user_id FK "copia del propietario para filtrar"
    int ordinal
    int page
    string content
    vector embedding
    string embedding_model
    int token_count
  }
  MEMORY {
    string id PK
    string user_id FK
    string content
    string source_message_id FK
    datetime created_at
    datetime updated_at
  }
  TASK {
    string id PK
    string user_id FK
    string content
    boolean done
    string created_via "MANUAL o PROPOSAL"
    datetime created_at
  }
  TOOL_PROPOSAL {
    string id PK
    string message_id FK
    string user_id FK
    string tool "nombre de una herramienta cerrada"
    jsonb arguments "validado con el esquema"
    string arguments_hash
    string status "PENDING, CONFIRMED, EXECUTED, REJECTED, EXPIRED o FAILED"
    datetime expires_at
    datetime decided_at
    string created_task_id FK
  }
  CITATION {
    string message_id PK
    string chunk_id PK
    int quote_start PK
    int quote_end
  }
  USAGE_EVENT {
    string id PK
    string user_id FK
    string kind "CHAT, EMBEDDING o VOICE_SESSION"
    string model
    int input_tokens
    int output_tokens
    int audio_seconds "solo voz, informado por la interfaz y no confiable"
    bigint cost_micros
    string correlation_id
    datetime created_at
  }
```

Las nueve entidades de la especificación (`User`, `Conversation`, `Message`, `Document`, `Chunk`, `Memory`, `Task`, `ToolProposal` y `UsageEvent`) se conservan. El diseño agrega `citation`, que registra qué fragmento respalda qué parte de una respuesta y permite verificar cada cita, y `chunk.user_id`, una copia del propietario que permite filtrar y aplicar seguridad a nivel de fila sin una unión.

**Restricciones que el diagrama no dibuja:** `user` es único por (`oidc_issuer`, `oidc_subject`); `chunk.user_id` debe coincidir con el propietario de su documento (clave foránea compuesta o disparador); la clave de `citation` es (`message_id`, `chunk_id`, `quote_start`). Eliminar un documento elimina sus fragmentos y vectores; eliminar un usuario elimina todo lo suyo. `usage_event` no contiene texto de mensajes ni de documentos. Cada tabla con datos de una persona tiene una política de seguridad a nivel de fila por `user_id` ([ADR 0003](adr/0003-recuperacion-documental-y-privacidad-por-propietario.md)).

## 9. Conceptos transversales

- **Contenido no confiable.** El texto de documentos y los resultados de herramientas se pasan al modelo como datos delimitados, nunca como instrucciones del sistema. Un documento puede contener instrucciones dirigidas al modelo: el diseño asume que lo hará y limita el daño con herramientas cerradas y confirmación ([ADR 0004](adr/0004-herramientas-confirmacion-y-contenido-no-confiable.md)).
- **Salida del modelo.** Se muestra como texto, nunca como HTML, y los enlaces no se siguen de forma automática. Las citas se muestran solo si apuntan a un fragmento recuperado de esa respuesta.
- **Autenticación y autorización.** OIDC en el BFF y cookie de sesión; el servicio de inteligencia artificial verifica el token de servicio y filtra todo por el propietario ([ADR 0002](adr/0002-bff-oidc-y-servicio-de-ia.md)).
- **Privacidad.** Registros sin contenido de mensajes ni de documentos, solo identificadores, tamaños y consumo. Borrado completo bajo demanda y plazo de retención definido (pregunta abierta de la hoja de ruta).
- **Consumo.** Cuota y presupuesto por persona antes de cada llamada al proveedor, límite de pasos por solicitud y de tokens por respuesta ([ADR 0005](adr/0005-voz-consumo-y-limites.md)).
- **Evaluación.** Un conjunto fijo de preguntas con documentos de referencia mide la recuperación y la exactitud de las citas, y otro conjunto de documentos con instrucciones maliciosas mide que el asistente no las obedezca. Corre en CI con el proveedor simulado y en una ejecución programada con el proveedor real.
- **Versiones de modelo.** Los modelos se configuran por nombre en un solo lugar y se fijan por entorno; un cambio de modelo exige volver a pasar la evaluación.
- **Internacionalización.** Interfaz en español y en inglés bajo `/es` y `/en`. El contenido de la conversación se conserva en el idioma de quien lo escribe.
- **Accesibilidad.** Foco visible, teclado, movimiento reducido y avisos para lectores de pantalla en las respuestas en flujo; el estado del micrófono se anuncia y se muestra siempre.

## 10. Decisiones de arquitectura

| ADR | Decisión |
|---|---|
| [0001](adr/0001-local-demo.md) | Demostración local explícita con respuestas preescritas |
| [0002](adr/0002-bff-oidc-y-servicio-de-ia.md) | BFF con OIDC y servicio de inteligencia artificial separado |
| [0003](adr/0003-recuperacion-documental-y-privacidad-por-propietario.md) | Recuperación documental y privacidad por propietario |
| [0004](adr/0004-herramientas-confirmacion-y-contenido-no-confiable.md) | Herramientas, confirmación y contenido no confiable |
| [0005](adr/0005-voz-consumo-y-limites.md) | Voz, consumo y límites |

## 11. Riesgos y deuda técnica

| Riesgo | Efecto | Mitigación |
|---|---|---|
| Inyección indirecta de instrucciones en un documento | El modelo podría proponer una acción que la persona no pidió | Herramientas cerradas, confirmación que muestra los argumentos, contenido como datos y evaluación con documentos maliciosos (ADR 0004) |
| Citas inventadas | La persona confía en un respaldo que no existe | Toda cita se comprueba contra los fragmentos recuperados antes de mostrarse; si no hay respaldo, la respuesta lo dice |
| Fuga entre personas en la recuperación | Fragmentos de otra persona en una respuesta | Filtro por propietario, seguridad a nivel de fila y prueba con dos cuentas (ADR 0003) |
| Un PDF malicioso compromete el analizador | Ejecución de código o consumo desmedido | Procesador aislado, sin red, con límites de memoria, tiempo y páginas |
| Consumo de voz difícil de medir | El audio no pasa por el servidor, así que el gasto no se mide ahí | Secreto efímero de vida corta, límite de sesiones, y límites de gasto del proyecto del proveedor (ADR 0005) |
| Uso abusivo de los modelos | Costo fuera de control | Cuota y presupuesto por persona, límite de pasos y de tokens (ADR 0005) |
| El proveedor cambia o retira un modelo | Cambio de comportamiento o interrupción | Modelo configurable, evaluación obligatoria al cambiar y una segunda opción probada |
| Datos de personas enviados a un tercero | Información fuera del control de la aplicación | Minimizar lo que se envía, revisar los controles de retención vigentes del proveedor antes de producción y explicar el tratamiento a la persona |
| La política de seguridad de contenido del prototipo es parcial | Una carga no prevista podría ejecutarse | Es una demostración con datos ficticios; en producción se define una política completa (fase 5) |
| Estado local sin transacciones entre pestañas | Dos pestañas pueden pisarse | Detección optimista hoy; el servidor es la fuente de verdad en producción |
| WebKit no se ejecuta en el equipo de desarrollo (falta una biblioteca del sistema) | Un fallo de WebKit se vería solo en CI | CI ejecuta los tres navegadores |
| El servidor no está construido | La arquitectura de producción no se ha ejercitado | Fases 1 a 5, cada una con criterios de salida |

## 12. Glosario

| Término | Significado |
|---|---|
| BFF | Servidor intermedio de la interfaz: guarda la sesión y los tokens para que el navegador no los tenga |
| OIDC | OpenID Connect: protocolo de inicio de sesión sobre OAuth 2.0 |
| Embedding (vector) | Lista de números que representa el significado de un texto y permite buscar por similitud |
| Fragmento (chunk) | Trozo de un documento con su vector, su página y su propietario |
| Recuperación | Buscar los fragmentos más cercanos a una pregunta para dárselos al modelo |
| Herramienta | Función que el modelo puede pedir; aquí solo propone y el servidor ejecuta |
| Propuesta | Registro de lo que el modelo quiere hacer, a la espera de confirmación |
| Inyección de instrucciones | Texto que intenta hacer que el modelo obedezca órdenes ajenas a quien lo usa |
| Credencial efímera | Secreto de vida corta que permite al navegador abrir una sesión de voz sin conocer la clave del proveedor |
| Seguridad a nivel de fila | Función de PostgreSQL que limita qué filas ve o cambia cada rol, aunque la consulta esté mal escrita |
| ADR | Registro de una decisión de arquitectura, con alternativas y consecuencias |
