# Modelos 3D

Carpeta reservada para modelos 3D (`.glb`) si más adelante se agrega un visor 360° de piezas reales.

En esta versión no se cargan modelos en la página: el reloj de la portada es vectorial (SVG) para que cargue al instante en cualquier teléfono, y las imágenes de producto son renders hechos de antemano con el estudio Three.js de `tools/studio/`. Así se obtiene el aspecto 3D sin descargar Three.js (~650 KB) en cada visita.

Recomendación para modelos futuros: `.glb` comprimido con Draco o Meshopt, menos de 1,5 MB por pieza, y carga solo cuando la persona toque «Ver en 360°».
