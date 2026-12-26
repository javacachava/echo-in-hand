# ADR 0003: recuperación documental y privacidad por propietario

- **Estado:** Aceptada como diseño; no implementada.
- **Fecha:** 2026-12-26

## Contexto

El asistente responde con fragmentos de los documentos de la persona. Eso exige una recuperación por similitud sobre vectores, y la recuperación es el punto donde más fácil se mezclan los datos de dos personas: basta una consulta sin filtro para devolver el fragmento más cercano de otra cuenta. OWASP incluye entre los riesgos de las aplicaciones con modelos de lenguaje la divulgación de información sensible (LLM02) y las debilidades de vectores y embeddings (LLM08). El borrado también importa: eliminar un documento debe eliminar sus fragmentos y vectores, no solo ocultarlos.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **pgvector en el mismo PostgreSQL** | Propiedad, fragmentos, vectores y borrado en cascada en una sola transacción y un solo modelo de acceso; una sola copia de seguridad | Los índices aproximados y el filtrado por propietario exigen cuidado; el volumen está acotado por la base |
| Servicio de vectores dedicado con un espacio por persona | Escala de búsqueda propia | Otro sistema que asegurar, sincronizar y borrar; la propiedad vive en dos lugares |
| Búsqueda de texto completo sin vectores | Sin embeddings ni envío de contenido a un tercero | Peor recuperación semántica |

## Decisión

1. **pgvector dentro de PostgreSQL.** El fragmento guarda su texto (necesario para verificar citas), su página, su vector y el modelo con el que se calculó.
2. **Propietario en cada fila.** `chunk.user_id` copia el propietario del documento, y una clave foránea compuesta (`document_id`, `user_id`) impide que ambos difieran.
3. **Doble barrera.** Toda consulta de recuperación incluye `WHERE user_id = $1`, y además cada tabla con datos de una persona tiene una política de seguridad a nivel de fila por `user_id`, con el identificador fijado por transacción mediante un ajuste local. La API se conecta con un rol que no es dueño de las tablas y no tiene `BYPASSRLS`, y las tablas usan `FORCE ROW LEVEL SECURITY`: según la documentación de PostgreSQL, quienes son dueños de una tabla normalmente la saltan, igual que los superusuarios y los roles con `BYPASSRLS`, y sin ninguna política la tabla niega todo acceso por defecto.
4. **Empezar con búsqueda exacta.** El corpus de una persona es pequeño: una búsqueda exacta apoyada en un índice B-tree sobre `user_id` es correcta y suficiente. La documentación de pgvector indica que un índice sobre la columna del filtro puede dar una búsqueda exacta rápida en muchos casos y que los índices exactos funcionan bien con condiciones que cubren un porcentaje bajo de filas, que es el caso de los fragmentos de una persona entre los de todas. Un índice HNSW se agrega solo cuando una medición lo justifique, y entonces hay tres puntos de diseño. Primero, un índice aproximado compartido entre personas permite que los vectores de una afecten la exhaustividad y la velocidad de las demás; para aislarlas pgvector propone particiones por lista o tablas separadas, y no un índice parcial por persona, que solo recomienda cuando el filtro tiene pocos valores distintos. Segundo, los resultados con HNSW quedan limitados por el máximo de tuplas visitadas (`hnsw.max_scan_tuples`) y por la memoria disponible, y antes de pgvector 1.0 había que activar los análisis iterativos con `hnsw.iterative_scan`, así que se mide cuántos resultados vuelven con el filtro de propietario. Tercero, para filtrar por distancia pgvector recomienda una expresión común de tabla materializada con el filtro de distancia fuera de ella.
5. **Un modelo de embeddings por columna.** Cambiar de modelo o de dimensión exige recalcular los vectores con una migración, y la pregunta se vectoriza siempre con el mismo modelo.
6. **Fragmentación por página y párrafo** con solapamiento, guardando la página para citarla.
7. **Borrado completo.** Eliminar un documento borra en cascada sus fragmentos y vectores y encola la eliminación del archivo con reintentos. Eliminar una memoria o una conversación la borra de la base. Las copias de seguridad conservan lo borrado hasta que rotan: el plazo se publica en el aviso de privacidad ([pregunta abierta 3](../ROADMAP.md#preguntas-abiertas)).
8. **Sin contenido en registros.** La recuperación registra identificadores, cantidades y duraciones, nunca texto.
9. **Lo que sale de la API** hacia el BFF y la interfaz es la respuesta y las citas verificadas, no el conjunto completo de fragmentos recuperados.

## Consecuencias

- Cada consulta paga el costo de fijar el propietario de la transacción y de evaluar la política; es el precio de una defensa que sigue funcionando si una consulta se escribe mal.
- El modelo de embeddings queda atado al esquema: cambiarlo es una migración, no una configuración.
- Si el volumen supera lo razonable para una sola base, la recuperación se separa detrás de la API sin cambiar el contrato.

## Verificación

- Con dos cuentas, la consulta de B nunca devuelve fragmentos de A, aunque sean los más cercanos, y una consulta sin filtro hecha con el rol de la aplicación devuelve cero filas de otra cuenta por la política.
- El rol de la aplicación no es dueño de las tablas y no tiene `BYPASSRLS` (prueba contra el catálogo).
- Una prueba cuenta filas y objetos antes y después de eliminar un documento y no queda ninguno.
- Si se agrega un índice aproximado, una prueba compara sus resultados con los de la búsqueda exacta de la misma persona y registra la diferencia.
- La evaluación de recuperación alcanza el umbral registrado en el repositorio.

## Referencias

- PostgreSQL, [seguridad a nivel de fila](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).
- pgvector, [documentación del proyecto](https://github.com/pgvector/pgvector) (secciones de filtrado y de multiinquilino, y preguntas frecuentes sobre HNSW).
- OWASP, [Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/): LLM02 Sensitive Information Disclosure y LLM08 Vector and Embedding Weaknesses.
