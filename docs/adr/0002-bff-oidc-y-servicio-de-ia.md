# ADR 0002: BFF con OIDC y servicio de inteligencia artificial separado

- **Estado:** Aceptada como diseño; no implementada.
- **Fecha:** 2026-12-26

## Contexto

La versión real necesita identidad, una clave del proveedor de modelos que nunca llegue a un navegador, procesamiento de archivos no confiables y datos de varias personas en una misma base. La especificación propone una interfaz Next.js que actúa como servidor intermedio (BFF) con OIDC y un servicio FastAPI para la inteligencia artificial. Hay que decidir dónde viven los tokens, si el servicio de inteligencia artificial es un componente aparte y cómo se autentican entre sí.

El borrador del IETF sobre OAuth 2.0 para aplicaciones en el navegador describe el patrón BFF: el servidor intermedio actúa como cliente OAuth confidencial, guarda los tokens de acceso y de actualización en el contexto de una sesión por cookie sin exponerlos a la aplicación del navegador, y reenvía las solicitudes al servidor de recursos. El mismo borrador recomienda esta arquitectura con firmeza para aplicaciones empresariales, aplicaciones sensibles y aplicaciones que manejan datos personales, y pide evaluar primero un BFF completo antes de optar por un backend que solo media los tokens (versión 27, secciones 6.1 y 6.2).

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **BFF en Next.js y servicio FastAPI privado** | Ningún token ni clave llega al navegador; el procesamiento de archivos y la clave del proveedor quedan aislados en un servicio sin exposición pública; el ecosistema de Python es el natural para documentos y evaluación | Dos pilas tecnológicas y dos despliegues; un contrato interno que mantener |
| Todo en Next.js (Route Handlers y trabajadores en TypeScript) | Un solo lenguaje y un solo despliegue | El analizador de archivos no confiables queda en el mismo proceso que la sesión de las personas, y la clave del proveedor en el servicio expuesto |
| Aplicación de una sola página con una API pública | Menos piezas | Tokens en el navegador, expuestos a cualquier código que se ejecute en la página |

## Decisión

1. **BFF como cliente confidencial.** Next.js se autentica con el proveedor OIDC mediante el flujo de código de autorización con PKCE (RFC 9700 lo exige a los clientes públicos y lo recomienda a los confidenciales, como el BFF), y guarda la sesión del lado del servidor con una cookie `HttpOnly`, `Secure` y con `SameSite`. Ningún token de acceso ni de actualización llega al navegador.
2. **Protección contra CSRF** en toda solicitud que cambia datos, con un token sincronizador además de `SameSite`.
3. **Servicio de inteligencia artificial privado.** FastAPI no es accesible desde internet y solo acepta llamadas del BFF. Es el único componente con la clave del proveedor de modelos.
4. **Token de servicio entre el BFF y la API.** El BFF firma un token de vida corta (60 segundos o menos) con una clave asimétrica, con la audiencia de la API, la identidad de la persona y un identificador único. La API valida firma, audiencia y vencimiento y no acepta nada más. No se reenvía el token del proveedor de identidad: la API es privada y el BFF es su único límite de confianza.
5. **La API es dueña del esquema y de las migraciones.** El BFF no tiene credenciales de base de datos.
6. **Procesador de archivos aparte.** Un proceso sin credenciales de base de datos, de almacenamiento ni de internet recibe los bytes de un archivo y devuelve texto por páginas, con límites de memoria, tiempo y páginas. La API hace el resto.
7. **Criterio para revisar la decisión:** si el procesamiento se reduce a texto plano y el equipo trabaja en un solo lenguaje, el servicio de Python y el procesador pueden fusionarse con el BFF sin cambiar el modelo de datos ni las garantías.

## Consecuencias

- La superficie expuesta es una sola: el BFF. Comprometer la interfaz no entrega tokens ni la clave del proveedor.
- Cada llamada interna lleva un token de servicio: hay que gestionar la rotación de la clave de firma.
- El contrato entre el BFF y la API se prueba como contrato y se versiona.
- Dos entornos de ejecución que mantener actualizados y auditar.

## Verificación

- Ningún token de acceso ni de actualización aparece en cookies, almacenamiento local ni respuestas que lleguen al navegador (prueba que los inspecciona).
- La API rechaza llamadas sin token de servicio, con token vencido, con audiencia equivocada y con firma alterada.
- La API no es alcanzable desde fuera de la red privada (prueba de red en el entorno de vista previa).
- El procesador no puede abrir conexiones salientes ni leer la base de datos (prueba que lo intenta).

## Referencias

- IETF, [OAuth 2.0 for Browser-Based Applications](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-browser-based-apps), versión 27, secciones 6.1 y 6.2: backend para el frontend y backend que media los tokens.
- IETF, [RFC 9700, Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html), sección 2.1.1, flujo de código de autorización y PKCE.
