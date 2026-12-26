# ADR 0005: voz, consumo y límites

- **Estado:** Aceptada como diseño; no implementada.
- **Fecha:** 2026-12-26

## Contexto

Un asistente con modelos de lenguaje cuesta dinero en cada llamada, y el gasto lo decide quien tiene la clave. Abierto a muchas personas, ese gasto puede crecer sin control por un error o por abuso; OWASP lo recoge como consumo sin límites (LLM10 en la lista de 2025). La voz añade un problema propio: con WebRTC el audio viaja del navegador al proveedor sin pasar por el servidor, de modo que el servidor no puede medir ni cortar la sesión mientras ocurre.

La documentación de OpenAI para la API Realtime por WebRTC describe el patrón previsto. El navegador pide a un servidor del desarrollador una clave efímera; ese servidor, con la clave estándar, llama a `POST /v1/realtime/client_secrets`; y el navegador se autentica directamente con esa clave en `POST https://api.openai.com/v1/realtime/calls`, enviando su oferta SDP. El secreto vence según `expires_after.seconds` (600 segundos por defecto, de 10 a 7200), puede abrir varias sesiones hasta que venza, y una sesión ya iniciada puede continuar después de ese plazo. La configuración de la sesión, como el modelo y las instrucciones, se fija al crear el secreto.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **WebRTC con secreto efímero emitido por el servidor** | Audio directo y baja latencia; la clave permanente nunca sale del servidor; el servidor fija el modelo y las instrucciones al crear el secreto | El servidor no ve el audio ni su duración, así que el control del gasto es indirecto |
| Relevar el audio por el servidor | El servidor puede medir y cortar en tiempo real | Más latencia y un componente más, con tráfico de audio sostenido, que operar y proteger |
| Sin voz | Elimina el problema | Se pierde una parte de la demostración |

## Decisión

1. **El texto es el canal principal.** La voz es opcional y está apagada por defecto. Se activa con una acción explícita (pulsar para hablar) y el navegador pide el micrófono solo entonces, nunca al cargar la página.
2. **Permiso primero, secreto después.** La interfaz pide el permiso del micrófono antes de solicitar el secreto, de modo que el plazo del secreto corre cuando la conexión ya puede abrirse, y una denegación no consume cuota ni llama al proveedor.
3. **Credencial efímera con configuración del servidor.** El BFF reenvía la solicitud al servicio de inteligencia artificial con el token de servicio ([ADR 0002](0002-bff-oidc-y-servicio-de-ia.md)). Ese servicio comprueba la cuota, el presupuesto y las sesiones del día y, solo entonces, pide el secreto con la clave estándar. El modelo, las instrucciones y la voz se fijan en esa petición: el navegador no puede cambiarlos. La sesión de voz de la primera versión es una conversación sin herramientas ni acceso a documentos. Si más adelante se agregan herramientas, las de escritura siguen el [ADR 0004](0004-herramientas-confirmacion-y-contenido-no-confiable.md): propuesta y confirmación.
4. **Plazo corto y configurable.** El secreto se emite con un plazo breve que se parte de 30 segundos y se ajusta con mediciones del tiempo real de conexión; el mínimo del proveedor es 10 segundos. Un secreto filtrado abre sesiones solo mientras no venza.
5. **Lo que el servidor no puede cortar se limita desde fuera.** Como una sesión iniciada puede continuar tras el vencimiento del secreto y el servidor no forma parte de la conexión, los topes reales son tres. Primero, un proyecto del proveedor dedicado a la voz, con su propio presupuesto y sus límites de tasa, de modo que agotarlo no afecte al texto. Segundo, un máximo de sesiones de voz por persona y por día, aplicado antes de emitir cada secreto. Tercero, un cierre por tiempo en la interfaz, que acota el gasto de un uso legítimo pero no se considera una barrera, porque un cliente modificado puede omitirlo. Antes de producción se comprueba en el panel del proveedor que el proyecto admite un tope de gasto duro; si no lo admite, la voz no se habilita.
6. **Cuota y presupuesto antes de cada llamada de texto.** Antes de llamar al proveedor, la API reserva el costo máximo estimado (los tokens de entrada contados más el tope de salida configurado) con una actualización atómica que solo se aplica si la reserva cabe en la cuota de la persona y en el presupuesto global. Si no cabe, rechaza sin contactar al proveedor. Al terminar, liquida con el consumo real, también cuando la llamada falla.
7. **Topes por solicitud.** Número máximo de pasos con herramientas (4 por defecto), tokens de salida por respuesta, tamaño de la entrada y fragmentos recuperados por consulta, y un límite de frecuencia por persona en el BFF.
8. **Modelos y precios en la configuración.** Los nombres de modelo y la tabla de precios viven en un solo lugar y por entorno. Un cambio de modelo exige volver a pasar la evaluación descrita en la [arquitectura](../ARCHITECTURE.md).
9. **Registro de consumo sin contenido.** Cada llamada deja un `usage_event` con la persona, el tipo (`CHAT`, `EMBEDDING` o `VOICE_SESSION`), el modelo, los tokens, el costo estimado y un identificador de correlación, nunca texto ni audio. Para la voz, el evento registra la emisión del secreto; `audio_seconds` es opcional, lo informa la interfaz al cerrar la sesión (dato no confiable, solo estadístico) y el gasto real se concilia con el panel de uso del proveedor.
10. **Higiene del micrófono.** Indicador visible mientras el micrófono está abierto, pulsar para hablar por defecto, y pistas detenidas al terminar, al ocultar la página y ante cualquier error.
11. **Privacidad.** El audio llega al proveedor: el aviso de privacidad lo dice, y los controles de retención del proveedor se revisan con una persona calificada antes de producción (fase 6 de la [hoja de ruta](../ROADMAP.md)).

## Consecuencias

- El gasto de voz solo se acota de forma indirecta y depende de un control del proveedor que debe comprobarse. Si no hay tope duro, no hay voz: se prefiere perder la función a dejar el gasto abierto.
- La reserva atómica agrega una escritura por llamada y exige liquidar al terminar.
- El registro de consumo no basta para facturar: el panel del proveedor es la fuente de verdad del gasto de voz.
- Los topes de pasos y de tokens pueden recortar respuestas largas; los valores se ajustan con la evaluación.

## Verificación

- Con la cuota agotada, el servidor rechaza la siguiente llamada antes de contactar al proveedor (prueba con un proveedor simulado que cuenta las llamadas).
- Dos solicitudes simultáneas que juntas superan la cuota: solo una reserva tiene éxito.
- Con el permiso del micrófono denegado no se solicita ningún secreto ni se consume cuota. Con el permiso concedido, al detener la sesión las pistas quedan liberadas.
- Se comprueba en la ejecución programada con el proveedor real que un secreto vencido no abre una sesión nueva.
- Una prueba busca cadenas centinela de mensajes y de audio en todos los registros y no las encuentra.

## Referencias

- OpenAI, [Realtime API con WebRTC](https://developers.openai.com/api/docs/guides/realtime-webrtc): secretos efímeros, `client_secrets` y `calls`.
- OWASP, [Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/): LLM10 Unbounded Consumption.
