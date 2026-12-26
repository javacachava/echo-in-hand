# PDF.js local worker

`pdf.worker.mjs` procede de `pdfjs-dist@6.5.438`, licencia Apache 2.0 incluida. Su SHA-256 coincide con el archivo del paquete npm. El motor se carga solo al seleccionar un PDF; se desactivan fuentes externas, WASM, XFA y fetch de recursos desde el worker, con límites de archivo, páginas, texto y tiempo. La revisión no equivale a una auditoría de seguridad para archivos no confiables. https://mozilla.github.io/pdf.js/
