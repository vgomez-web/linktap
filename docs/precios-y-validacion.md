# Precios y validación

Los importes públicos se mantienen en `data/pricing.json`. Las plantillas están en `templates/pricing/`. Las páginas finales conservan HTML estático y no necesitan descargar los precios mediante JavaScript.

Para cambiar importes, editar el JSON y ejecutar `python3 scripts/build_pricing.py`. Guardar también las páginas generadas. Para cambiar textos o diseño de esas páginas, editar la plantilla correspondiente y regenerar.

Comprobar con `python3 scripts/build_pricing.py --check` y `node scripts/check_commercial_pages.mjs`. El workflow comprueba archivos desactualizados y sintaxis de scripts y JSON-LD. No publica ni modifica automáticamente tarifas.

El identificador interno `necesario` corresponde a Esencial. El identificador `empresa` del formulario corresponde a Empresa + Business. Empresa sin Business conserva su solicitud por WhatsApp.

Esta fuente cubre los importes públicos del inicio, perfiles, tarjetas, reseñas, solicitud y llms.txt. Los Workers externos pueden tener sus propias tablas. Antes de cambiar tarifas, comprobar sus cálculos y los correos recibidos. La centralización del frontend no actualiza el backend.

## Verificación pendiente

La calculadora de reseñas tenía una cadena de texto incompleta en el formateador CLP. Se corrigió sin cambiar los precios vigentes.

Faltan pruebas interactivas en celular y una solicitud real identificada como prueba para verificar almacenamiento, confirmación y entrega de correo. No considerar un éxito simulado como recepción real.

Datos confirmados por el responsable el 5 de diciembre de 2026 — Vicente Gómez Sitja, gomezsitja@gmail.com. Plazo de entrega, rondas de cambios y conservación de datos pendientes de definir. No publicar condiciones inventadas.
