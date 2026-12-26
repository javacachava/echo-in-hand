# Operación local

Usa Node 24, `npm ci` y `npm run dev` en loopback (4330). `npm run build` y `npm run start` sirven la compilación en 4331. `ECHO_ORIGIN` selecciona el origen de pruebas. No se requieren claves ni servicios. El worker PDF es local y corresponde a la versión fijada de `pdfjs-dist`.

Las muestras temporales no se envían ni quedan en almacenamiento; solo usar archivos ficticios para esta revisión. El estado de la demo sí se guarda en el navegador cuando está disponible: no es un espacio privado. «Reiniciar demo» lo borra después de confirmar. No hay despliegue ni configuración de producción. Cualquier integración real necesitaría autorización, backend, protección de archivos, identidad, cuotas y pruebas de seguridad independientes.
