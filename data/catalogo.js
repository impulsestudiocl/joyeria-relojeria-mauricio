/*
  CATÁLOGO EDITABLE — Joyería & Relojería Mauricio
  -------------------------------------------------
  Este archivo es la única fuente de datos del catálogo. Para agregar un producto real:
    1. Copia un bloque de "productos" y cambia id, nombre, categoría, material y descripción.
    2. Pon las fotos en assets/images/productos/ (800 px y 480 px de ancho, formato .webp).
    3. Cambia "ilustrativo" a false cuando la foto y los datos sean del local.
    4. Deja "precio" en null mientras no esté confirmado: la web mostrará «Consultar precio».

  Estado de los datos (08-12-2026):
    - Categorías y materiales: tomados de publicaciones públicas del Instagram del local.
    - Productos e imágenes: ILUSTRATIVOS (renders generados por Impulse Studio). No son piezas del local.
    - Precios: no publicados. No inventar.
*/
window.MAURICIO_CATALOGO = {
  categorias: [
    { id: 'anillos',   nombre: 'Anillos',          grupo: 'joyeria', imagen: 'ring-pave',      verificado: true,  nota: 'Anillos con circones en oro 18K y anillos de compromiso en plata rodinada (publicaciones ago–sep 2026).' },
    { id: 'cadenas',   nombre: 'Cadenas',          grupo: 'joyeria', imagen: 'chain',          verificado: true,  nota: 'Cadenas en oro 18K (publicación sep 2026).' },
    { id: 'aros',      nombre: 'Aros',             grupo: 'joyeria', imagen: 'earrings',       verificado: true,  nota: 'Aros en oro 18K y aros de plata rodinada (sep 2026).' },
    { id: 'pulseras',  nombre: 'Pulseras',         grupo: 'joyeria', imagen: 'bracelet',       verificado: true,  nota: 'Pulseras en oro 18K y en plata rodinada con dijes (sep 2026).' },
    { id: 'colgantes', nombre: 'Colgantes y dijes', grupo: 'joyeria', imagen: 'pendant',       verificado: true,  nota: 'Dijes y collares (sep 2026).' },
    { id: 'relojes',   nombre: 'Relojes',          grupo: 'relojes', imagen: 'watch-classic',  verificado: true,  nota: 'Relojes Casio, Q&Q y C&O (publicación ago 2026).' },
    { id: 'murales',   nombre: 'Relojes murales',  grupo: 'relojes', imagen: 'wallclock',      verificado: true,  nota: 'Relojes murales, incluye opciones Casio (sep 2026).' },
    { id: 'correas',   nombre: 'Correas',          grupo: 'relojes', imagen: 'straps',         verificado: false, nota: 'Se verificó el servicio de cambio y ajuste de correas. Falta confirmar si venden correas sueltas.' }
  ],

  materiales: ['Oro 18K', 'Plata 925', 'Plata rodinada', 'Acero', 'Por confirmar'],

  productos: [
    { id: 'solitario-plata-rodinada', nombre: 'Anillo solitario', categoria: 'anillos', material: 'Plata rodinada', imagen: 'ring-solitaire', precio: null, ilustrativo: true,
      descripcion: 'Anillo de compromiso de estilo clásico con circón central. El local publica modelos de compromiso en plata rodinada en todas las tallas.',
      detalles: ['Plata rodinada', 'Circón central', 'Tallas: consultar'], etiquetas: ['compromiso', 'circón', 'regalo'] },
    { id: 'anillo-circones-oro', nombre: 'Anillo con circones', categoria: 'anillos', material: 'Oro 18K', imagen: 'ring-pave', precio: null, ilustrativo: true,
      descripcion: 'Anillo con hilera de circones. Pieza ilustrativa basada en la línea de anillos con circones en oro 18K que muestra el local.',
      detalles: ['Oro 18K', 'Circones', 'Tallas: consultar'], etiquetas: ['circón', 'oro'] },
    { id: 'cadena-oro', nombre: 'Cadena fina', categoria: 'cadenas', material: 'Oro 18K', imagen: 'chain', precio: null, ilustrativo: true,
      descripcion: 'Cadena de eslabón fino para usar sola o con un dije. Largos y grosores disponibles: consultar.',
      detalles: ['Oro 18K', 'Largo: consultar', 'Cierre mosquetón'], etiquetas: ['cadena', 'collar', 'oro'] },
    { id: 'aros-gota-oro', nombre: 'Aros gota con circón', categoria: 'aros', material: 'Oro 18K', imagen: 'earrings', precio: null, ilustrativo: true,
      descripcion: 'Aros colgantes de diseño delicado con circón. Ilustración de referencia para la línea de aros en oro 18K.',
      detalles: ['Oro 18K', 'Circones', 'Par'], etiquetas: ['aros', 'circón', 'regalo'] },
    { id: 'pulsera-huellitas', nombre: 'Pulsera con dijes de huellita', categoria: 'pulseras', material: 'Plata rodinada', imagen: 'bracelet', precio: null, ilustrativo: true,
      descripcion: 'Inspirada en la colección de plata rodinada con circones y dijes de mascotas que el local presentó en septiembre de 2026.',
      detalles: ['Plata rodinada', 'Dijes con circón', 'Largo: consultar'], etiquetas: ['mascotas', 'perrito', 'gatito', 'dije', 'regalo'] },
    { id: 'colgante-corazon', nombre: 'Colgante corazón', categoria: 'colgantes', material: 'Plata 925', imagen: 'pendant', precio: null, ilustrativo: true,
      descripcion: 'Dije de corazón con cadena. Pieza ilustrativa para la sección de colgantes y dijes.',
      detalles: ['Plata 925', 'Incluye cadena: consultar'], etiquetas: ['dije', 'corazón', 'regalo', 'collar'] },
    { id: 'reloj-clasico-verde', nombre: 'Reloj clásico esfera verde', categoria: 'relojes', material: 'Por confirmar', imagen: 'watch-classic', precio: null, ilustrativo: true,
      descripcion: 'Reloj análogo de vestir con correa de cuero. Ilustración: los modelos y marcas reales (Casio, Q&Q, C&O) se confirman con el local.',
      detalles: ['Análogo', 'Correa de cuero', 'Marca y modelo: consultar'], etiquetas: ['análogo', 'hombre', 'regalo'] },
    { id: 'reloj-acero-blanco', nombre: 'Reloj de acero esfera blanca', categoria: 'relojes', material: 'Acero', imagen: 'watch-steel', precio: null, ilustrativo: true,
      descripcion: 'Reloj análogo con brazalete metálico. Ilustración de referencia.',
      detalles: ['Análogo', 'Brazalete metálico', 'Marca y modelo: consultar'], etiquetas: ['análogo', 'acero'] },
    { id: 'reloj-deportivo', nombre: 'Reloj deportivo esfera negra', categoria: 'relojes', material: 'Por confirmar', imagen: 'watch-sport', precio: null, ilustrativo: true,
      descripcion: 'Reloj de uso diario con correa de caucho. Ilustración de referencia.',
      detalles: ['Análogo', 'Correa de caucho', 'Resistencia al agua: consultar'], etiquetas: ['deportivo', 'diario'] },
    { id: 'reloj-dama', nombre: 'Reloj de dama', categoria: 'relojes', material: 'Por confirmar', imagen: 'watch-lady', precio: null, ilustrativo: true,
      descripcion: 'Reloj de caja pequeña y correa clara. Ilustración de referencia.',
      detalles: ['Análogo', 'Caja pequeña', 'Marca y modelo: consultar'], etiquetas: ['mujer', 'regalo'] },
    { id: 'reloj-mural', nombre: 'Reloj mural', categoria: 'murales', material: 'Por confirmar', imagen: 'wallclock', precio: null, ilustrativo: true,
      descripcion: 'El local publicó nuevos relojes murales en distintos estilos y tamaños, incluidas opciones Casio. Imagen ilustrativa.',
      detalles: ['Para hogar u oficina', 'Tamaños: consultar'], etiquetas: ['mural', 'pared', 'hogar', 'oficina', 'casio'] },
    { id: 'correas-cuero', nombre: 'Correas de cuero', categoria: 'correas', material: 'Por confirmar', imagen: 'straps', precio: null, ilustrativo: true,
      descripcion: 'Cambio y ajuste de correas en el local. Colores, medidas y disponibilidad de correas sueltas: por confirmar.',
      detalles: ['Cambio y ajuste en el local', 'Medida: llevar el reloj'], etiquetas: ['correa', 'cuero', 'servicio'] }
  ]
};
