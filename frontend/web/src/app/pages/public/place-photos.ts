import { menuPhotos } from './menu-photos';

// Fotos del local y de los eventos, en public/fotos/. Como las de la carta, son de bancos
// libres (Wikimedia Commons) y de referencia: no muestran a Hermos ni a su gente. Están
// recortadas. El autor y la licencia se citan al final de cada página.
export const placePhotos = {
  grill: {
    src: '/fotos/lugar-parrilla.webp',
    name: 'Costillas en la parrilla',
    alt: 'Dos costillares con salsa BBQ asándose sobre la parrilla',
    author: 'Corvair Owner',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Grilling_ribs_on_the_Weber_Gas_Grill.jpg',
  },
  terrace: {
    src: '/fotos/lugar-terraza.webp',
    name: 'Terraza',
    alt: 'Mesa de caña bajo un techo de paja, rodeada de plantas',
    author: 'PattayaPatrol',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:DSCF0817_Shaded_bamboo_seating_in_a_cozy_outdoor_caf%C3%A9_with_leafy_greenery_and_a_burst_of_pink_blossoms_beyond_the_railing.jpg',
  },
  indoor: {
    src: '/fotos/lugar-interior.webp',
    name: 'Interior',
    alt: 'Salón con mesas de madera y lámparas de luz cálida',
    author: 'PattayaPatrol',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:DSC_9844_Cozy_cafe_interior_with_warm_hanging_wicker_lamps_neatly_arranged_shelves_of_treats_and_inviting_wooden_seating.jpg',
  },
  karaoke: {
    src: '/fotos/evento-karaoke.webp',
    name: 'Karaoke',
    alt: 'Micrófono en primer plano con luces desenfocadas detrás',
    author: 'A S M Jobaer',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Gooseneck_microphone_on_podium_with_stage_bokeh_lights_01.jpg',
  },
  live: {
    src: '/fotos/evento-musica.webp',
    name: 'Música en vivo',
    alt: 'Cinco músicos con guitarras en un escenario de luz azul',
    author: '-taracollette',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Daytona_Lights.jpg',
  },
  birthday: {
    src: '/fotos/evento-cumpleanos.webp',
    name: 'Cumpleaños',
    alt: 'Pastel de cumpleaños con las velas encendidas',
    author: 'Francesca Cesa Bianchi',
    license: 'CC BY-SA 3.0 IT',
    source: 'https://commons.wikimedia.org/wiki/File:Italy_-_birthday_cake_with_candles_5.jpg',
  },
  company: {
    src: '/fotos/evento-empresa.webp',
    name: 'Eventos de empresa',
    alt: 'Mesa larga puesta para seis personas en un salón de madera',
    author: 'Shixart1985',
    license: 'CC BY 2.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Table_set_for_dining_in_a_modern_restaurant_interior_with_wooden_walls_and_elegant_decor.jpg',
  },
  season: {
    src: '/fotos/evento-temporada.webp',
    name: 'Menú de temporada',
    alt: 'Pavo asado en salsa con papas, zanahorias y verduras',
    author: 'Kolforn',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:-2019-12-22_Roast_turkey_served_vegtables,_pigs_in_blanket,_stuffing,_cranberry_sauce_tartlet,_and_gravy,_Trimingham.JPG',
  },
  // La misma de la carta: el asado familiar
  family: {
    src: '/fotos/asado-familiar.webp',
    name: 'Reuniones familiares',
    ...menuPhotos['asado-familiar'],
  },
};
