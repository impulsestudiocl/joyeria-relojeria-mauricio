# Verificación de contenidos · Joyería & Relojería Mauricio

Revisión: 08-12-2026 · Fuente principal: perfil público de Instagram [@joyeriayrelojeriamauricio](https://www.instagram.com/joyeriayrelojeriamauricio/) (151 seguidores) y sus publicaciones de 2023 y 2026.

## 1. Información verificada (se usa en la demo)

| Dato | Valor | Fuente |
|---|---|---|
| Nombre | Joyería & Relojería Mauricio | Perfil de Instagram |
| Dirección | Av. Pedro de Valdivia 3403, Ñuñoa | Bio y publicación del 02-09-2026 |
| Referencia | Metro Ñuñoa, sector Pedro de Valdivia | Publicaciones del 13-08 y 02-09-2026 |
| WhatsApp / teléfono | +56 9 8713 6891 | Publicación del 02-09-2026 y enlace de la bio |
| Catálogo de WhatsApp | wa.me/c/56987136891 | Enlace de la bio |
| Rubros | Oro · Plata · Relojes · Reparaciones · Cambio de pila y correas | Bio |
| Joyería en oro 18K | Aros, anillos con circones, dijes, cadenas y pulseras | Publicación del 28-09-2026 |
| Plata 925 | Selección de joyas en plata 925 | Publicación del 21-08-2026 |
| Plata rodinada con circones | Pulseras con dijes de perritos, collares y aros de gatitos | Publicación del 28-09-2026 |
| Anillos de compromiso | Plata rodinada, «todas las tallas» | Publicación del 10-08-2026 |
| Marcas de relojes | Casio, Q&Q, C&O | Publicación del 13-08-2026 |
| Relojes murales | Distintos estilos y tamaños, opciones Casio | Publicación del 23-09-2026 |
| Servicios de relojería | Cambio y ajuste de correas, reparaciones y mantenciones, cambio de pilas | Publicación del 21-08-2026 |
| Frases propias | «Calidad, confianza y tradición en cada detalle» · «Nuestra meta es tu satisfacción» · «Tu tiempo, tu estilo, nuestra pasión» | Publicaciones del 31-01, 02-09 y 13-08-2026 |

## 2. Información publicada que debe confirmarse

| Dato | Valor en la demo | Motivo |
|---|---|---|
| Horario | Lunes a viernes 9:00–19:00 · Sábado 10:00–14:00 | Publicado el 02-09-2026; puede haber cambiado. Domingo no aparece y se muestra «Cerrado (no publicado)». |
| Venta de correas sueltas | Categoría «Correas» con etiqueta «Por confirmar» | Solo se verificó el servicio de cambio y ajuste. |
| Metro Ñuñoa, Líneas 3 y 6 | Texto de contacto | Dato de transporte público; confirmar la salida más cercana al local. |
| Ubicación en el esquema del mapa | Pin junto a la estación | Esquema referencial, no a escala. Confirmar la cuadra exacta en el mapa interactivo. |

## 3. Recursos ilustrativos (reemplazar o aprobar)

- **Todas las imágenes de productos** (12 piezas × 2 vistas) y de la sección de relojería son renders 3D generados por Impulse Studio con Three.js (`tools/studio/`). No son piezas del local. Están rotuladas «Ilustrativo» o «Imagen ilustrativa».
- **Los 12 productos del catálogo** son de demostración: nombres descriptivos basados en los tipos de pieza que el local publica. Ningún precio, modelo, medida ni marca se atribuye a una pieza concreta.
- **El reloj de la portada** es una ilustración vectorial original con la inscripción «Mauricio · Joyería · Relojería». No representa un reloj que el local venda.
- **Consejos de cuidado** en la sección de relojería: recomendaciones generales, no procesos del local.
- **No se usaron fotos del Instagram del local**: no hay autorización para usarlas.

## 4. Lo que la demo no inventa

No hay precios, años de trayectoria, testimonios, reseñas, valoraciones, certificaciones, garantías, plazos de reparación, quilataje de piezas específicas ni correo electrónico.

## 5. Datos a solicitar al propietario antes de publicar

1. Autorización para usar fotografías del Instagram o, mejor, sesión de fotos del local y de 10–20 piezas reales.
2. Horario vigente, incluidos festivos y domingo.
3. Lista de productos para el catálogo inicial: nombre, material, quilataje o ley, medidas, tallas y si se muestra precio o «Consultar precio».
4. Confirmar categorías definitivas (por ejemplo, si venden correas sueltas y qué marcas de relojes mantienen).
5. Servicios de relojería que realizan en el local y los que derivan; plazos y rangos de valor si quieren mostrarlos.
6. Historia del local para la sección «Nosotros»: año de apertura, quién atiende y qué los distingue.
7. Correo electrónico de contacto (hoy no verificado).
8. Logotipo o preferencia de marca (la demo usa un monograma «M» provisorio).
9. Dominio deseado y autorización para publicar (GitHub Pages u otro hosting).
10. Ficha de Google Business Profile: confirmar si existe y alinear dirección, horario y teléfono.

## 6. Antes de publicar (lista técnica)

- [ ] Quitar `<meta name="robots" content="noindex, nofollow">` de `index.html`.
- [ ] Cambiar `<link rel="canonical">` y `og:image` a URLs absolutas del dominio final.
- [ ] Quitar la barra «Propuesta de demostración» y la nota del pie.
- [ ] Reemplazar productos ilustrativos y poner `ilustrativo: false`.
- [ ] Actualizar horario en `js/modules/config.js`, en la tabla de contacto y en el JSON-LD.
- [ ] Ejecutar `npm run audit` y revisar `capturas/auditoria.json`.
