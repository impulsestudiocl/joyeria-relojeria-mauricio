// Datos del negocio: única fuente para enlaces y textos de contacto.
export const NEGOCIO = {
  nombre: 'Joyería & Relojería Mauricio',
  whatsapp: '56987136891',            // verificado: publicado en Instagram
  telefonoVisible: '+56 9 8713 6891',
  instagram: 'https://www.instagram.com/joyeriayrelojeriamauricio/',
  direccion: 'Av. Pedro de Valdivia 3403, Ñuñoa',
  zonaHoraria: 'America/Santiago',
  // Horario publicado en Instagram el 02-09-2026. Confirmar con el propietario antes de publicar.
  // Días: 0 = domingo … 6 = sábado. Horas en formato 24 h (hora de Santiago).
  horario: {
    1: [9, 0, 19, 0], 2: [9, 0, 19, 0], 3: [9, 0, 19, 0], 4: [9, 0, 19, 0], 5: [9, 0, 19, 0],
    6: [10, 0, 14, 0],
    0: null,
  },
};

export const waLink = (texto = '') =>
  `https://wa.me/${NEGOCIO.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

export const MENSAJES = {
  general: 'Hola, vi su página y quería hacer una consulta.',
  busqueda: 'Hola, estoy buscando una pieza que no encontré en la página. ¿Me pueden ayudar?',
  producto: (p) => `Hola, quería consultar por: ${p.nombre} (${p.material}). ¿Está disponible y cuál es su precio?`,
};
