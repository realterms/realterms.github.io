# RealTerms · Astra

Sitio estático preparado para servir en /astra/ por HTTP local o HTTPS. No necesita instalación ni compilación. Se conserva noindex. No hay analítica, cookies ni servicios de pago. No se ha publicado.

## Decisiones

Portada inspirada en Reelmark, tienda en Smoothie Slider y recorrido comercial en Designjoy. En REFERENCIAS.md se detalla qué se adaptó. La tipografía y los medios son locales. El carrusel se mueve a petición del usuario. Hay entrada animada, navegación con flechas y alternativa con movimiento reducido.

Los 15 servicios siguen el orden del brief. Cada ejemplo se abre en un diálogo con marco adaptado al ancho. El código de las demos se importa al abrirlas. Solo PISO descarga Three.js y el GLB. En equipos sin WebGL queda una imagen ampliable por estancias. Para evitar pedir datos personales, las reservas y los pagos usan datos de ejemplo. RESPUESTA reconoce consultas por reglas locales. TELEFONO simula una llamada mediante opciones escritas. DATOS permite descargar un CSV real con cifras ficticias.

El enlace directo a Instagram copia la palabra del servicio o DIAGNÓSTICO. Si el navegador bloquea el portapapeles, se muestra la palabra para escribirla. La copia requiere HTTPS o localhost.

## Comprobaciones

- Playwright en Chrome local, ruta /astra/, a 320, 390, 768 y 1440 px. 60 recorridos de principio a confirmación, reinicio y cierre. Se probaron también el carrusel, las cuatro consultas del chat, la carga de la maqueta, las direcciones de contacto de las demos y las palabras que llegan al portapapeles. Se interceptó la salida a Instagram. Sin errores de consola, respuestas HTTP fallidas ni desbordes detectados.
- Se corrigieron el salto de los botones al pasar el puntero, la base del marco en escritorio y los nombres accesibles del carrusel. Se acortó la entradilla para que se vean las acciones de las tarjetas.
- Capturas en .qa/390.jpg y .qa/1440.jpg. Pruebas y fuente del módulo 3D en .qa, fuera de las dependencias de ejecución. Las pruebas utilizan las herramientas locales del entorno de trabajo.

## Lighthouse móvil

Última ejecución local con Chrome y Lighthouse, sobre la portada. Resultados guardados en .qa/results.json.

| Métrica | Valor |
| --- | ---: |
| Rendimiento | 100 |
| Accesibilidad | 100 |
| Buenas prácticas | 100 |
| SEO | 63 |
| Transferencia inicial | 234 469 bytes |
| FCP | 0,99 s |
| LCP | 1,28 s |
| CLS | 0,0044 |
| TBT | 38 ms |

## Qué queda pendiente

El objetivo de 90 en SEO es incompatible con el noindex del duelo en esta versión de Lighthouse. La única comprobación SEO fallida fue is-crawlable. Se mantiene la directiva del brief. Las puntuaciones de laboratorio varían con la carga del equipo y el servidor. No se verificaron dispositivos físicos, la entrega de mensajes de Instagram ni el alojamiento público. Los ejemplos no procesan operaciones reales.

