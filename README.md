# Echo in Hand

**Prototipo de un asistente de documentos y tareas, en español e inglés: conversaciones con respuestas preescritas, notas, tareas que exigen confirmación y búsqueda literal en muestras TXT y PDF que nunca salen del navegador. Incluye el diseño de su versión de producción: un servicio de inteligencia artificial con recuperación filtrada por propietario, herramientas con esquemas cerrados y voz con credenciales efímeras. Ese diseño está documentado y no construido.**

El repositorio contiene el prototipo funcional de la interfaz y la arquitectura, el modelo de datos, las decisiones y la hoja de ruta de la versión real: una interfaz Next.js con un servidor intermedio (BFF) que se autentica con OIDC, un servicio FastAPI para la inteligencia artificial y los documentos, PostgreSQL con pgvector, y las API de OpenAI para texto, herramientas y voz.

*English: a prototype of a document and task assistant in Spanish and English: conversations with pre-written replies, notes, tasks that require confirmation, and literal search over TXT and PDF samples that never leave the browser. It includes the design of its production version: an artificial intelligence service with owner-filtered retrieval, closed tool schemas and voice with ephemeral credentials. That design is documented, not built.*

[![CI](https://github.com/javacachava/echo-in-hand/actions/workflows/ci.yml/badge.svg)](https://github.com/javacachava/echo-in-hand/actions/workflows/ci.yml)

[Demo en vivo](https://oliverascencio.com/demos/echo-in-hand/es/) · [Arquitectura](docs/ARCHITECTURE.md) · [Hoja de ruta](docs/ROADMAP.md) · [Decisiones (ADR)](docs/adr) · [Índice de documentación](docs/README.md)

![Conversación de Echo in Hand con la columna de hilos, notas y tareas](docs/evidence/conversation-1440.png)

## Estado

> **Prototipo conceptual, versión 0.1.0.** Echo in Hand no es un asistente real: no hay modelo de lenguaje, cuentas, servidor, micrófono ni servicio de voz. Las respuestas están escritas de antemano, los datos son ficticios y todo lo que se guarda vive en el navegador, sin privacidad entre personas. Las muestras de documentos se leen en memoria y se descartan al salir.

| Área | Estado | Detalle |
|---|---|---|
| Conversaciones con hilos | Simulado | Hasta 20 hilos y 100 mensajes por hilo. Las respuestas son tipos predefinidos que se traducen al cambiar de idioma; no son contenido generado. |
| Notas | Implementado | Hasta 100 notas de 1000 caracteres, con edición y borrado. Son el equivalente local de la memoria explícita. |
| Tareas con confirmación | Implementado | Crear o editar una tarea exige confirmar. Hasta 100 tareas de 200 caracteres. |
| Muestras TXT y PDF | Implementado | Hasta 5 archivos de 5 MB. PDF.js extrae texto seleccionable en un worker del mismo origen, con límites de 25 páginas, un millón de caracteres y 15 segundos. Sin OCR ni PDF con contraseña. Nada se sube ni se guarda. |
| Búsqueda literal con fragmentos | Implementado | Distingue mayúsculas, devuelve hasta 20 fragmentos con archivo y, en PDF, página. Un fragmento se lleva a la conversación como selección manual; la respuesta preescrita no lo interpreta. |
| Voz | Simulado | Una visualización. No pide permisos ni abre el micrófono. |
| Español e inglés | Implementado | Rutas `/es` y `/en`. La traducción necesita revisión editorial. |
| Persistencia local | Implementado | `localStorage` validado con Zod y detección optimista de cambios en otra pestaña. No es atómica. |
| Accesibilidad | Parcial | Verificada con axe, teclado y siete anchos de pantalla. Falta la revisión con lector de pantalla y dispositivos físicos. |
| Servicio de inteligencia artificial con recuperación y citas verificables | Diseñado | FastAPI, PostgreSQL con pgvector y OpenAI ([ADR 0002](docs/adr/0002-bff-oidc-y-servicio-de-ia.md) y [ADR 0003](docs/adr/0003-recuperacion-documental-y-privacidad-por-propietario.md)). |
| Herramientas con esquemas cerrados y confirmación en el servidor | Diseñado | Propuesta, confirmación validada y texto de archivos tratado como datos ([ADR 0004](docs/adr/0004-herramientas-confirmacion-y-contenido-no-confiable.md)). |
| Voz real con credenciales efímeras, cuotas y presupuesto | Diseñado | WebRTC, secreto de vida corta y consumo medido ([ADR 0005](docs/adr/0005-voz-consumo-y-limites.md)). |
| Asesoramiento profesional autónomo, correo o calendario reales, ejecución de código, agentes sin supervisión y memoria implícita permanente | Fuera de alcance | Excluidos desde la [especificación](docs/SPEC.md). |

## Qué incluye

- **Recorrido completo de la interfaz:** hilos, mensajes, notas, tareas con confirmación, documentos y voz visual, en dos idiomas.
- **Documentos sin salir del equipo:** la extracción de texto de un PDF ocurre en el navegador, con límites de tamaño, páginas, caracteres y tiempo, y una prueba comprueba que no se envía ningún archivo.
- **Honestidad sobre lo simulado:** la interfaz marca que las respuestas son preescritas y que no hay inteligencia artificial, y no inventa citas.
- **Diseño de producción documentado:** arquitectura con diagramas, modelo de datos, decisiones con alternativas y hoja de ruta con criterios de salida.
- **Seguridad pensada para una aplicación con modelos de lenguaje:** el diseño parte de las categorías de OWASP para estas aplicaciones (inyección de instrucciones, exceso de autonomía, consumo sin límite) y las convierte en criterios de aceptación comprobables.
- **Identidad propia:** niebla con anillos de eco, Bricolage Grotesque y Newsreader alojadas en el mismo origen.

## Stack

| Capa | Prototipo (hoy) | Producción (objetivo) |
|---|---|---|
| Interfaz | Next.js 16.4 (App Router), React 19.3 y TypeScript estricto | Igual, con un servidor intermedio (BFF) que se autentica por OIDC ([ADR 0002](docs/adr/0002-bff-oidc-y-servicio-de-ia.md)) |
| Validación | Zod 4.6 sobre el estado guardado | Zod en el BFF y Pydantic en el servicio de inteligencia artificial |
| Documentos | `pdfjs-dist` 6.5 en el navegador, búsqueda literal | Extracción en un servicio aislado, fragmentos y vectores en PostgreSQL con pgvector ([ADR 0003](docs/adr/0003-recuperacion-documental-y-privacidad-por-propietario.md)) |
| Servicio de inteligencia artificial | Ninguno | FastAPI con la API Responses de OpenAI para texto y herramientas |
| Voz | Visualización sin micrófono | WebRTC con la API Realtime y secretos efímeros emitidos por el servidor ([ADR 0005](docs/adr/0005-voz-consumo-y-limites.md)) |
| Datos | `localStorage` | PostgreSQL |
| Identidad | Ninguna | OIDC con el BFF como cliente confidencial |
| Pruebas | ESLint 10, TypeScript y dos scripts (dominio e interfaz con Playwright 1.65 y axe, en Chromium, Firefox y WebKit) | Además, evaluaciones de recuperación y de inyección de instrucciones, y pruebas de aislamiento entre cuentas |

## Empezar

Requisitos: Node 24 (`nvm use`) y npm. Las pruebas de interfaz necesitan Google Chrome (en `/usr/bin/google-chrome` o en la ruta de `CHROMIUM_PATH`) y los navegadores de Playwright.

```sh
npm ci
npm run dev        # http://127.0.0.1:4330/es  (inglés: /en)
```

Verificación completa, igual que en CI:

```sh
npm run lint && npm run typecheck && npm run build
npx playwright install --with-deps chromium firefox webkit
npm run start &    # sirve la compilación en http://127.0.0.1:4331/es
ECHO_ORIGIN=http://127.0.0.1:4331 npm test
```

Variables de entorno:

| Variable | Uso |
|---|---|
| `ECHO_ORIGIN` | Origen contra el que corren las pruebas de interfaz (por defecto `http://127.0.0.1:4330`). |
| `DEMO_BASE` | Ruta base cuando la aplicación se exporta como sitio estático en un subdirectorio, por ejemplo `/demos/echo-in-hand/`. Activa `output: 'export'`. |
| `CHROMIUM_PATH` | Ruta del ejecutable de Chrome para las pruebas. |
| `WEBKIT_EXECUTABLE_PATH` | Ruta opcional de un WebKit propio para las pruebas. |

No se requieren claves ni servicios externos.

## Estructura

```text
app/[locale]/        Rutas /es y /en, y la identidad visual
components/          Aplicación, documentos y estado de la demostración
lib/
  domain.ts          Hilos, mensajes, notas y tareas con esquemas Zod y reglas de dominio
  pdf.ts             Extracción de texto con PDF.js y sus límites
public/assets/       Tipografías, worker de PDF.js, iconos y logotipo, con sus licencias
tests/               Dominio y recorrido de interfaz
docs/                Arquitectura, hoja de ruta, ADR, especificación, QA, diseño y evidencias
```

## Documentación

| Documento | Contenido |
|---|---|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Contexto, bloques, flujos, estados, modelo de datos, seguridad y riesgos, con diagramas |
| [ROADMAP.md](docs/ROADMAP.md) | Fases hacia producción, criterios de salida y preguntas abiertas |
| [adr/](docs/adr) | Decisiones de arquitectura con alternativas y consecuencias |
| [SPEC.md](docs/SPEC.md) | Especificación del producto |
| [QA.md](docs/QA.md) | Registro histórico de verificaciones del prototipo |
| [design/](docs/design) | Identidad de marca y sistema visual |
| [prototype/](docs/prototype) | Documentos originales del prototipo: arquitectura, aceptación y operación |
| [licenses.md](docs/licenses.md) | Licencias y procedencia de tipografías y dependencias |

## Calidad y seguridad

- TypeScript estricto, ESLint, compilación y pruebas en cada cambio (GitHub Actions con permisos de solo lectura y acciones fijadas por *commit*).
- `npm audit` y Dependabot semanal. Política de reporte en [SECURITY.md](SECURITY.md).
- El código del prototipo no usa cookies, `fetch`, micrófono, WebSocket ni analítica, y una prueba verifica que no se envían archivos ni se hacen peticiones a otros orígenes.
- Este repositorio no contiene credenciales ni datos personales. En producción, la clave de OpenAI, la cadena de conexión y el secreto del cliente OIDC serán secretos del servidor, nunca variables del navegador.
- Las muestras documentales deben ser ficticias: el prototipo no está pensado para información sensible.

## Licencia y créditos

El código y los textos propios se publican bajo licencia MIT (véase [LICENSE](LICENSE)). Bricolage Grotesque y Newsreader se distribuyen con licencia SIL OFL; Next.js, React, PDF.js y el resto de dependencias, bajo licencias de código abierto detalladas en [docs/licenses.md](docs/licenses.md). La marca de anillos concéntricos es un vector propio.

Autoría: Oliver Ascencio · [oliverascencio.com](https://oliverascencio.com)
