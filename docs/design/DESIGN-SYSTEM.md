# Echo in Hand — sistema visual de revisión

Nota del 24 de diciembre de 2026: los dos párrafos siguientes describen los prototipos estáticos de la raíz de esta carpeta. La app publicada (`app-next`) usa la identidad de la sección final.

Se mantiene la identidad conceptual violeta y azul del kit: fondo `#111526`, panel `#161B30`, tinta `#EDF0FF`, acento `#B8C8FF` y azul `#748BD9`. La familia Geist está incluida en `assets/geist.woff2` con su licencia `assets/GEIST-LICENSE.txt`. Espaciados, radios y tiempo de movimiento siguen `tokens.json`; las superficies y etiquetas de estado se adaptan a su contenido real.

La onda circular suministrada en `logo.svg` permanece intacta. `assets/isotipo.svg`, `assets/favicon.svg` y las versiones monocromáticas son derivados locales de ese vector, no marcas registradas ni archivos de identidad aprobados. La representación de voz usa anillos geométricos animados; su estado visible explica que es una simulación sin acceso al micrófono. La animación se desactiva con `prefers-reduced-motion`.

Componentes: navegación, aviso de simulación, conversación, campo de mensaje, panel de voz, editor de notas, lista de tareas y diálogo de confirmación. Hay foco visible, controles identificados y navegación adaptable; la barra lateral pasa a navegación horizontal en pantallas pequeñas. No se copió código ni interfaz de terceros. Referencias de interacción: experiencia de voz de ChatGPT y controles de memoria de Claude; solo como patrones de interacción.

## Revisión visual · 1 diciembre 2026

La conversación conserva el carácter azul de Echo y suma capas suaves y una visualización orbital original. Los iconos Lucide locales incluyen su licencia en `assets/icons/LICENSE`. El control de vista previa sigue indicado como visual: no inicia, escucha ni graba un micrófono. La separación entre conversación, notas y tareas se apoya en [Google PAIR: expectativas y confianza](https://codelabs.developers.google.com/codelabs/pair-guidebook) y [OpenAI: controles de voz](https://help.openai.com/en/articles/20001274-chatgpt-voice), sin copiar interfaces.
# Referencias de muestra

El recorrido de fuente muestra un texto ficticio integrado, su fragmento exacto y un vínculo navegable; las respuestas son preescritas y los archivos seleccionados no se analizan. Se consultó la [guía de Microsoft sobre fuentes y recuperación](https://learn.microsoft.com/azure/ai-studio/concepts/retrieval-augmented-generation) como referencia de trazabilidad, sin presentar este recorrido como recuperación real.

## Niebla y anillos de eco · 24 diciembre 2026

La app publicada dejó el fondo azul marino con acento lavanda, que era casi igual al de otras demos del kit, y adoptó una identidad propia. El área de trabajo es de luz diurna: niebla `#F3F5F2` con superficies blancas, y la barra lateral es de tinta profunda `#16262B`. Los cuatro colores saturados (coral, ámbar, agua y cielo) aparecen solo como anillos de eco: la marca, el avatar de cada respuesta del asistente y el orbe del estudio de voz. Así el color siempre significa que responde Echo. Los botones primarios son coral con texto de tinta y los secundarios son contornos de tinta con forma de píldora.

La tipografía separa las voces. La interfaz y los títulos usan Bricolage Grotesque variable. El texto del usuario va en una burbuja de tinta alineada a la derecha y el del asistente va en Newsreader variable, sin burbuja, junto al avatar de anillos y con la etiqueta «Echo, respuesta preescrita» para que quede claro que el contenido es fijo. Se retiraron las etiquetas en mayúsculas con espaciado, los números de la navegación, la tarjeta de espacio de trabajo y el acento de color en una palabra de los titulares.

Los radios son 12 px en campos, 18 px en avisos y paneles pequeños, 28 px en paneles principales y 999 px en botones y etiquetas, de modo que la jerarquía se lee por la forma además del color. El orbe solo se anima cuando la persona inicia la vista visual y se detiene con `prefers-reduced-motion`. Hasta 860 px de ancho la barra lateral pasa a una franja superior; hasta 540 px las pestañas inactivas muestran solo el icono (el nombre accesible se conserva) y la activa muestra su texto.
