// La carta del restaurante, copiada de la web y no importada: la app no comparte código
// con frontend/web. Es contenido fijo, porque el sistema solo reserva mesas (sección 8).
// El precio se guarda ya escrito, con su símbolo, porque hay rangos y tamaños.

export interface MenuDish {
  name: string;
  description?: string;
  price: string;
  // Clave de la foto en menu-photos.ts; solo la llevan los platos que se muestran con foto
  photo?: string;
}

export interface MenuGroup {
  title?: string;
  dishes: MenuDish[];
}

export interface MenuSection {
  id: string;
  title: string;
  lead: string;
  note?: string;
  groups: MenuGroup[];
}

export const menuSections: MenuSection[] = [
  {
    id: 'entradas',
    title: 'Entradas',
    lead: 'Para abrir la mesa mientras llega la parrilla.',
    note: 'En las alitas de 15 y 30 unidades, cada salsa adicional cuesta $1.50.',
    groups: [
      {
        title: 'Hamburguesas',
        dishes: [
          {
            name: 'Súper Hermos',
            photo: 'super-hermos',
            description:
              'Matambre, res y pollo con lechuga, tomate, triple tocino y cheddar. Con papas.',
            price: '$13',
          },
          {
            name: 'De matambre',
            description: 'Con salsa a elegir: maracuyá, hawaiana o búfalo.',
            price: '$10',
          },
          { name: 'Hermos', description: 'Res y pollo.', price: '$7' },
          { name: 'Clásica', price: '$5' },
        ],
      },
      {
        title: 'Alitas',
        dishes: [
          {
            name: 'Seis unidades',
            photo: 'alitas',
            description:
              'Salsa a elegir: BBQ, honey mustard, hawaiana, maracuyá, búfalo, queso, fresa o mango.',
            price: '$5.75 a $6.75',
          },
          { name: 'Quince unidades', price: '$14' },
          { name: 'Treinta unidades', price: '$27' },
        ],
      },
      {
        title: 'Para compartir',
        dishes: [
          {
            name: 'Copa mexicana',
            description: 'Res molida, tocino, guacamole, frejol y nachos.',
            price: '$4.25 pequeña · $6.75 grande',
          },
          {
            name: 'Tacos Hermos',
            photo: 'tacos-hermos',
            description: 'Dos porciones de pollo, res o mixto, con guacamole y salsa de queso.',
            price: '$5',
          },
          {
            name: 'Morcilla asada',
            description: 'Con pico de gallo y patacones.',
            price: '$5.50',
          },
          {
            name: 'Ensalada César',
            photo: 'ensalada-cesar',
            description: 'Pollo, croutones, parmesano, vegetales y aderezo.',
            price: '$5',
          },
          {
            name: 'Canastas pequeñas',
            description: 'Cuatro unidades de camarón, mexicana o mixta de res, pollo y ternera.',
            price: '$6',
          },
          {
            name: 'Canasta gigante',
            description: 'De camarón, mexicana o mixta.',
            price: '$6',
          },
        ],
      },
    ],
  },
  {
    id: 'piqueos',
    title: 'Snacks y piqueos',
    lead: 'Fuentes grandes pensadas para repartir en el centro de la mesa.',
    groups: [
      {
        dishes: [
          {
            name: 'Picada Hermos familiar',
            description:
              'Cuatro empanadas, cuatro brochetas mar y tierra y cuatro canastas mixtas, con papas, ensalada y salsas.',
            price: '$26',
          },
          {
            name: 'Súper combo Hermos',
            description:
              'Cuatro canastas mexicanas, cuatro nuggets, hamburguesa de pollo, hamburguesa de carne, cuatro alitas y papas cheddar.',
            price: '$25',
          },
          {
            name: 'Mix picada Hermos',
            photo: 'mix-picada',
            description:
              'Costilla, choricillo, morcilla, chorizo ahumado y choripán, con guacamole y pan de ajo.',
            price: '$20',
          },
          {
            name: 'Panceta',
            description: 'Cerdo con guacamole, limón y pico de gallo.',
            price: '$12',
          },
          { name: 'Milanesa de pollo a la pizza', price: '$10.50' },
          { name: 'Milanesa de pollo napolitana', price: '$9.50' },
          { name: 'Choclo o moro chicloso mixto', price: '$9 a $9.50' },
          { name: 'Chicharrón de camarón', price: '$9' },
          { name: 'Brocheta asada de camarón', photo: 'brocheta-camaron', price: '$8' },
          { name: 'Brocheta mar y tierra', price: '$8' },
          { name: 'Picada parrillera', price: '$7' },
          { name: 'Papas mega cheddar', price: '$15' },
          { name: 'Papas cheddar', photo: 'papas-cheddar', price: '$6' },
          { name: 'Papas a la diabla', price: '$6' },
          { name: 'Empanaditas de carne', photo: 'empanaditas', price: '$5' },
          { name: 'Empanaditas de queso', price: '$4' },
          { name: 'Nuggets de pollo', price: '$5' },
          { name: 'Choripán', price: '$4.50' },
        ],
      },
    ],
  },
  {
    id: 'costillas',
    title: 'Festín de costillas',
    lead: 'La especialidad de la casa: costilla babyback con salsas hechas aquí.',
    note: 'Todas se sirven con papas y ensalada fría.',
    groups: [
      {
        dishes: [
          {
            name: 'Costilla Hermos',
            photo: 'costilla-hermos',
            description: 'Media costilla babyback con salsa Hermos y parmesano.',
            price: '$13.50',
          },
          {
            name: 'Caprese',
            description: 'Salsa de queso mozzarella y parmesano.',
            price: '$9',
          },
          { name: 'Búfalo', description: 'Salsa picante.', price: '$9' },
          { name: 'Fresa', price: '$9' },
          { name: 'Hawaiana tropical', description: 'Salsa de piña.', price: '$9' },
          { name: 'BBQ', photo: 'costilla-bbq', price: '$8.50' },
          { name: 'Teriyaki', description: 'Salsa de soya y vegetales.', price: '$8.50' },
          { name: 'Honey mustard', price: '$8.50' },
          { name: 'Maracuyá', price: '$8.50' },
          { name: 'Mango', description: 'Por temporada.', price: '$8.50' },
        ],
      },
    ],
  },
  {
    id: 'asados',
    title: 'Asados tradicionales',
    lead: 'El plato de todos los días, servido completo.',
    note: 'Todos incluyen arroz blanco o moro, menestra, ensalada de fideo, papa y ensalada fría.',
    groups: [
      {
        title: 'Una carne',
        dishes: [
          { name: 'Costilla de cerdo', price: '$7.25' },
          { name: 'Chuleta', photo: 'chuleta', price: '$5.75' },
          { name: 'Filete de res', price: '$5.50' },
          { name: 'Pollo', price: '$5' },
          { name: 'Ubre', price: '$5' },
          { name: 'Ternera', price: '$4' },
        ],
      },
      {
        title: 'Para varios',
        dishes: [
          {
            name: 'Mixtos',
            description: 'Dos carnes a elegir, en el mismo plato.',
            price: '$6.75 a $10.25',
          },
          {
            name: 'Asado familiar',
            photo: 'asado-familiar',
            description:
              'Costilla, pollo, res, ternera, ubre y choricillo, con dos porciones de arroz y menestra y ensalada fría.',
            price: '$25',
          },
          {
            name: 'Asado jumbo',
            description: 'Lo mismo que el familiar, con cuatro porciones.',
            price: '$38',
          },
        ],
      },
    ],
  },
  {
    id: 'cortes',
    title: 'Cortes VIP',
    lead: 'Cortes gruesos al punto que pidas, pesados antes de ir a la parrilla.',
    note: 'Todos se sirven con papas baby y ensalada fría.',
    groups: [
      {
        title: 'Res',
        dishes: [
          { name: 'Picaña, 500 g', photo: 'picana', price: '$24' },
          { name: 'Lomo bife, 500 g', price: '$23' },
          { name: 'Lomo, 500 g', price: '$22' },
          { name: 'Tomahawk, 650 g', photo: 'tomahawk', price: '$19.75' },
          { name: 'Rib eye, 500 g', photo: 'rib-eye', price: '$16' },
          { name: 'T-bone, 500 g', photo: 't-bone', price: '$15' },
        ],
      },
      {
        title: 'Cerdo',
        dishes: [
          { name: 'Matambre a la pizza, 900 g', price: '$24.50' },
          { name: 'Babyback, 1 kg', price: '$22' },
          { name: 'Matambre, 900 g', price: '$18' },
          { name: 'Cowboy, 500 g', price: '$16' },
        ],
      },
      {
        title: 'Mixto',
        dishes: [
          {
            name: 'Brocheta mixta, 500 g',
            description: 'Cerdo, res y chorizo.',
            price: '$15',
          },
        ],
      },
    ],
  },
  {
    id: 'pastas',
    title: 'Pastas',
    lead: 'Hechas al momento, para quien no viene por la parrilla.',
    note: 'Todas incluyen pan de ajo.',
    groups: [
      {
        dishes: [
          {
            name: 'Fetuccini Hermos',
            photo: 'fetuccini-hermos',
            description: 'Pollo, camarón, espinaca, parmesano y mozzarella.',
            price: '$9.25',
          },
          { name: 'Fetuccini con camarones', price: '$9' },
          { name: 'Lasaña de carne', photo: 'lasana', price: '$8.50' },
          { name: 'Macarrones con carne', price: '$8' },
          { name: 'Spaghetti con pollo al pesto', price: '$8' },
          { name: 'Spaghetti a la boloñesa', photo: 'spaghetti', price: '$8' },
          { name: 'Fetuccini a la carbonara', price: '$8' },
        ],
      },
    ],
  },
  {
    id: 'cafe',
    title: 'Café',
    lead: 'Para la sobremesa, que aquí suele ser larga.',
    groups: [
      {
        title: 'Calientes',
        dishes: [
          { name: 'Latte', price: '$3' },
          { name: 'Cappuccino', photo: 'cappuccino', price: '$3' },
          { name: 'Bombón', price: '$3' },
          { name: 'Moccaccino', price: '$3.25' },
          { name: 'Americano', price: '$2' },
          { name: 'Expreso', price: '$2' },
        ],
      },
      {
        title: 'Fríos',
        dishes: [
          { name: 'Affogato', photo: 'affogato', price: '$3.50' },
          { name: 'Frappuccino', price: '$3.50' },
          { name: 'Frappemocca', price: '$3.50' },
          { name: 'Latte frío', photo: 'latte-frio', price: '$2.50' },
          { name: 'Café frío', price: '$2' },
        ],
      },
    ],
  },
  {
    id: 'bebidas',
    title: 'Bebidas',
    lead: 'Jugos exprimidos a diario y lo de siempre para acompañar.',
    groups: [
      {
        title: 'Jugos naturales',
        dishes: [
          { name: 'Jarra de jugo natural', photo: 'jugo-natural', price: '$3.50' },
          { name: 'Media jarra', price: '$2' },
          { name: 'Maracuyá con coco', price: '$2 clásica · $2.50 frozen' },
          { name: 'Limonada de coco', price: '$2 clásica · $2.50 frozen' },
          { name: 'Limonada', photo: 'limonada', price: '$1.75 clásica · $2.25 frozen' },
          { name: 'Limonada imperial', price: '$1.75 clásica · $2.25 frozen' },
        ],
      },
      {
        title: 'Milkshakes',
        dishes: [{ name: 'Oreo, fresa, chocolate o menta', photo: 'milkshake', price: '$3.50' }],
      },
      {
        title: 'Gaseosas, té y agua',
        dishes: [
          { name: 'Cola, 1.30 L', price: '$2' },
          { name: 'Fuzetea, 1 L', price: '$2' },
          { name: 'Cola, 500 ml', price: '$1' },
          { name: 'Fuzetea, 550 ml', price: '$1' },
          { name: 'Té', price: '$1.25' },
          { name: 'Agua', price: '$1' },
          { name: 'Agua mineral', price: '$1' },
        ],
      },
    ],
  },
  {
    id: 'guarniciones',
    title: 'Guarniciones',
    lead: 'Para pedir aparte o repetir.',
    groups: [
      {
        dishes: [
          { name: 'Arroz choclo chicloso', price: '$4' },
          { name: 'Arroz choclo cremoso', price: '$3.50' },
          { name: 'Arroz moro chicloso', price: '$3.50' },
          { name: 'Arroz moro cremoso', price: '$3' },
          { name: 'Papas', price: '$2.25' },
          { name: 'Patacones', photo: 'patacones', price: '$2.25' },
          { name: 'Ensalada de fideo', price: '$2.20' },
          { name: 'Arroz y menestra', price: '$1.75' },
          { name: 'Ensalada fría', price: '$1.50' },
        ],
      },
    ],
  },
];
