// Fotos de la carta, en public/fotos/. Copiado de frontend/web (la app no importa
// código de la web), con las mismas fotos. Vienen de bancos de fotos libres (Wikimedia
// Commons y Flickr) y son de referencia: muestran un plato parecido, no el que sirve
// el restaurante. Las licencias CC BY y CC BY-SA piden citar al autor y la licencia,
// por eso la carta lista estos datos al final.

export interface MenuPhoto {
  // Nombre bajo la foto cuando el del plato no se entiende fuera de su grupo
  label?: string;
  alt: string;
  author: string;
  license: string;
  source: string;
}

export const menuPhotos: Record<string, MenuPhoto> = {
  'super-hermos': {
    alt: 'Hamburguesa con queso, aros de cebolla y salsa BBQ, con papas fritas',
    author: 'jeffreyw',
    license: 'CC BY 2.0',
    source: 'https://www.flickr.com/photos/7927684@N03/9669011556',
  },
  alitas: {
    label: 'Alitas, seis unidades',
    alt: 'Alitas de pollo glaseadas con cebollín',
    author: 'arnold | inuyaki',
    license: 'CC BY 2.0',
    source: 'https://www.flickr.com/photos/58819758@N00/4116997928',
  },
  'tacos-hermos': {
    alt: 'Tacos en tortilla de harina con guacamole y limón',
    author: 'jeffreyw',
    license: 'CC BY 2.0',
    source: 'https://www.flickr.com/photos/7927684@N03/9641664708',
  },
  'ensalada-cesar': {
    alt: 'Ensalada César con pechuga de pollo a la plancha',
    author: 'avlxyz',
    license: 'CC BY-SA 2.0',
    source: 'https://www.flickr.com/photos/10559879@N00/521246021',
  },
  'mix-picada': {
    alt: 'Tabla de madera con chorizos y carne de cerdo asada en tiras',
    author: 'Horacio Cambeiro',
    license: 'CC BY-SA 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Asado_de_cerdo_con_costillas_y_chorizos_al_estilo_argentino_(presentaci%C3%B3n).jpg',
  },
  'brocheta-camaron': {
    alt: 'Brochetas de camarón asado sobre ensalada, con limón',
    author: 'Tangopaso',
    license: 'Dominio público',
    source: 'https://commons.wikimedia.org/wiki/File:Restaurant_du_col_d%27Osquich_-_Shrimps.jpg',
  },
  'papas-cheddar': {
    alt: 'Papas fritas cubiertas de queso cheddar rallado',
    author: 'Choctopus / Michele Hubacek',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:The_Hat,_chili_cheese_fries.jpg',
  },
  empanaditas: {
    alt: 'Empanadas fritas con pico de gallo y limón',
    author: 'stu_spivack',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Empanada_-_Stu_Spivack.jpg',
  },
  'costilla-hermos': {
    alt: 'Costilla de cerdo glaseada con papas fritas y ensalada de col',
    author: 'Prayitno',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Dixie_Style_Baby_Back_Ribs_(4760508256).jpg',
  },
  'costilla-bbq': {
    alt: 'Costillas de cerdo con salsa BBQ sobre una tabla de madera',
    author: 'Oleg Yunakov',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Glazed_barbecue_ribs_arranged_on_a_wooden_board.jpg',
  },
  chuleta: {
    alt: 'Chuleta de cerdo a la parrilla con arroz y vegetales',
    author: 'Ceeseven',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Grilled_Pork_Chop_with_Rice.jpg',
  },
  'asado-familiar': {
    alt: 'Parrilla con carnes, costillas y chorizos sobre las brasas',
    author: 'dr_pablogonzalez',
    license: 'CC BY-SA 2.0',
    source: 'https://www.flickr.com/photos/26160403@N02/2637007836',
  },
  picana: {
    alt: 'Tajada de picaña rosada por dentro, con ensalada',
    author: 'Sepato',
    license: 'CC BY 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Picanha_brazil.JPG',
  },
  tomahawk: {
    alt: 'Tres cortes tomahawk sobre la parrilla',
    author: 'StoppedTime',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Tomahawk_steaks_on_the_grill.jpg',
  },
  'rib-eye': {
    alt: 'Rib eye a la parrilla con papas fritas y salsa',
    author: 'Socket0',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Ribeye_steak,_chips,_b%C3%A9arnaise_sauce.jpg',
  },
  't-bone': {
    alt: 'Dos cortes T-bone asándose sobre la parrilla',
    author: 'Jon Sullivan',
    license: 'Dominio público',
    source:
      'https://commons.wikimedia.org/wiki/File:Porterhouse_steaks_grilling_barbecue_grills_meat.jpg',
  },
  'fetuccini-hermos': {
    alt: 'Fetuccini en salsa cremosa con camarones',
    author: 'Calgary Reviews',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Fiamma_-_Fettuccine_with_Alfredo_Sauce.jpg',
  },
  lasana: {
    alt: 'Porción de lasaña de carne gratinada',
    author: 'jules / stonesoup',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Lasagne_-_stonesoup.jpg',
  },
  spaghetti: {
    alt: 'Spaghetti a la boloñesa con queso rallado',
    author: 'Triplec85',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Spaghetti_Bolognese_von_Unico_Tauberbischofsheim.jpg',
  },
  cappuccino: {
    alt: 'Cappuccino con un dibujo en la espuma, en taza amarilla',
    author: 'Kgbo',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:A_cup_of_cappuccino_at_Indooroopilly_Shopping_Centre.JPG',
  },
  affogato: {
    alt: 'Helado de vainilla bañado en café expreso',
    author: 'Ewan Munro',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Vinoteca,_Smithfield,_London_(4485849609).jpg',
  },
  'latte-frio': {
    alt: 'Latte frío con crema en un frasco de vidrio',
    author: 'Michael Scialdone',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Iced_White_Mocha_in_a_Glass_Jug.jpg',
  },
  'jugo-natural': {
    alt: 'Tres vasos de jugo natural de maracuyá',
    author: 'Shijan Kaakkara',
    license: 'CC BY-SA 4.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Passion_Fruit_Juice_-_%E0%B4%AA%E0%B4%BE%E0%B4%B7%E0%B5%BB_%E0%B4%AB%E0%B5%8D%E0%B4%B0%E0%B5%82%E0%B4%9F%E0%B5%8D%E0%B4%9F%E0%B5%8D_%E0%B4%9C%E0%B5%8D%E0%B4%AF%E0%B5%82%E0%B4%B8%E0%B5%8D.jpg',
  },
  limonada: {
    alt: 'Limonada con hierbabuena y hielo en una jarra de vidrio',
    author: 'Lauren Stephan',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Apricot_lemonade_with_mint_and_ice_cubes.jpg',
  },
  milkshake: {
    label: 'Milkshake de Oreo, fresa, chocolate o menta',
    alt: 'Milkshake de fresa con crema batida',
    author: 'Alex Gorzen',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Strawberry_Milkshake_Whipped_Cream.jpg',
  },
  patacones: {
    alt: 'Plato de patacones dorados',
    author: 'Jdvillalobos',
    license: 'CC BY 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Patacones_-_Barranquilla.jpg',
  },
};
