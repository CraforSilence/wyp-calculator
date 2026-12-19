// Armas épicas que se craftean con el botín de los superjefes de la zona de guerra.
// Fuente: capturas del juego de Nayru (Regnum/Crafting/Bosses Warzone). Los nombres cortados en la
// captura ("Faja ritualística de Da...") se completaron con el nombre del jefe.

import type { DamageTypeName } from '@/types/weapon';

// Lo que se ve en el tooltip, en el orden del juego
export type BossWeapon = {
  name: string;
  /** Clave de traducción existente (singular): 'Espada', 'Arco Largo'... */
  category: string;
  icon: string;
  material: string;
  /** Por defecto 'Maestre' */
  quality?: string;
  /** Por defecto 'Épica'; null si el tooltip no la muestra */
  rarity?: string | null;
  bcmt: number;
  damage: [DamageTypeName, number, number][];
  /** El rango de daño se lee mal en la captura */
  damageUnsure?: boolean;
  speed: 'Rápida' | 'Media' | 'Lenta' | 'Muy lenta';
  range: number;
  durability: number;
  weight: number;
  itemLevel: number;
  requires: string;
  /** Por defecto 55 */
  reqLevel?: number;
  bonuses: [string, string][];
  /** Ranuras para gema vacías */
  sockets?: number;
  /** Receta propia; si falta, se arma con el botín del jefe (recipeFor) */
  recipe?: RecipeItem[];
  /** Datos de la receta cuando cambian de un arma a otra */
  craft?: { cost: number; seconds?: number; level?: number; success?: number };
};

export type Realm = 'rojo' | 'verde' | 'azul';

export type Boss = {
  id: string;
  name: string;
  /** Reino del jefe: pinta sus tarjetas (Ignis rojo, Syrtis verde, Alsius azul) */
  realm?: Realm;
  /** Para agrupar el selector (por ejemplo, por nivel) */
  group?: string;
  /** Imagen del modelo del arma (render del juego), para reconocerla por apariencia */
  render?: string;
  /** Materiales propios del jefe, por rol en la receta (solo superjefes) */
  loot?: { esencia: string; raro: string; x25: string; x60: string; x180: string };
  weapons: BossWeapon[];
};

// Receta de cada arma, en el orden del juego. Los tres jefes usan las mismas cantidades:
// arcos y báculos llevan tablón y 10 lingotes; cuerpo a cuerpo, 20 lingotes y nada de madera.
export type RecipeItem = { name: string; qty: number; loot: boolean };

const isRanged = (w: BossWeapon) => w.material === 'Madera endurecida' || w.category === 'Báculo';

export function recipeFor(boss: Boss, w: BossWeapon): RecipeItem[] {
  if (w.recipe) return w.recipe;
  const l = boss.loot!;
  const own = (name: string, qty: number) => ({ name, qty, loot: true });
  const common = (name: string, qty: number) => ({ name, qty, loot: false });
  return isRanged(w)
    ? [
        own(l.esencia, 1), common('Tablón de madera endurecida', 10), own(l.x60, 60), common('Encantamiento', 10),
        own(l.raro, 3), common('Lingote de acero fino', 10), own(l.x180, 180), own(l.x25, 25),
      ]
    : [
        common('Encantamiento', 10), own(l.x25, 25), own(l.x180, 180), own(l.esencia, 1),
        common('Lingote de acero fino', 20), own(l.x60, 60), own(l.raro, 3),
      ];
}

// Igual en las 15 recetas
export const RECIPE_FACTS = {
  craftingLevel: 9,
  success: 80,
  hours: 2,
  exp: 0,
  cost: 100000,
};

const ICON = '/icons/armas/';

export const BOSSES: Boss[] = [
  {
    id: 'daen',
    name: 'Daen Rha',
    realm: 'rojo',
    loot: {
      esencia: 'Esencia hirviente de Daen Rha',
      raro: 'Runa de invocación de Daen Rha',
      x25: 'Faja ritualística de Daen Rha',
      x60: 'Antiguos tejidos de Daen Rha',
      x180: 'Fragmento de escudo de Daen Rha',
    },
    weapons: [
      {
        name: 'Bengala fulminante del vengador', category: 'Báculo', icon: '/armas/bengala-fulminante-vengador.webp?v=1', material: 'Acero fino', bcmt: 21,
        damage: [['fuego', 55, 68], ['electrico', 11, 16]], speed: 'Media', range: 30, durability: 202, weight: 6, itemLevel: 75, requires: 'Mago',
        bonuses: [['Velocidad de invocación', '+5%'], ['Inteligencia', '+7'], ['Constitución', '+4'], ['Chance de crítico', '+16%']],
      },
      {
        name: 'Proyección ígnea', category: 'Arco Largo', icon: '/armas/proyeccion-ignea.webp?v=1', material: 'Madera endurecida', bcmt: 27,
        damage: [['punzante', 106, 126], ['fuego', 18, 23]], speed: 'Lenta', range: 30, durability: 186, weight: 6, itemLevel: 66, requires: 'Arquero',
        bonuses: [['Destreza', '+5'], ['Velocidad de ataque', '+5%'], ['Chance de crítico', '+18%']],
      },
      {
        name: 'Verdugo de los dioses', category: 'Espada', icon: '/armas/verdugo-dioses.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['cortante', 368, 403], ['fuego', 30, 30]], speed: 'Lenta', range: 0, durability: 202, weight: 15, itemLevel: 66, requires: 'Bárbaro',
        bonuses: [['Fuerza', '+6'], ['Velocidad de ataque', '+5%'], ['Chance de crítico', '+32%']],
      },
      {
        name: 'Tormenta desértica', category: 'Lanza', icon: '/armas/tormenta-desertica.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['cortante', 30, 30], ['punzante', 188, 238]], speed: 'Media', range: 2, durability: 202, weight: 8, itemLevel: 67, requires: 'Guerrero',
        bonuses: [['Fuerza', '+5'], ['Daño crítico', '+20%'], ['Chance de crítico', '+32%']],
      },
      {
        name: 'Trueno del desierto', category: 'Maza', icon: '/armas/trueno-desierto.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['punzante', 108, 118], ['aplastante', 160, 183], ['fuego', 30, 30]], speed: 'Lenta', range: 0, durability: 202, weight: 8, itemLevel: 67, requires: 'Guerrero',
        bonuses: [['Fuerza', '+5'], ['Chance de crítico', '+32%']],
      },
    ],
  },
  {
    id: 'evendim',
    name: 'Evendim',
    realm: 'verde',
    loot: {
      esencia: 'Esencia mágica de Evendim',
      raro: 'Gema antigua de Evendim',
      x25: 'Hueso espectral de Evendim',
      x60: 'Harapos inscritos de Evendim',
      x180: 'Fragmento de armadura de Evendim',
    },
    weapons: [
      {
        name: 'Veneno del rey lich', category: 'Báculo', icon: '/armas/veneno-rey-lich.webp?v=1', material: 'Acero fino', bcmt: 21,
        damage: [['hielo', 11, 16], ['electrico', 51, 73]], speed: 'Media', range: 30, durability: 202, weight: 6, itemLevel: 73, requires: 'Mago',
        bonuses: [['Velocidad de invocación', '+5%'], ['Inteligencia', '+7'], ['Salud', '+50'], ['Chance de crítico', '+16%']],
      },
      {
        name: 'Garra ineludible de los muertos vivientes', category: 'Arco Largo', icon: '/armas/garra-ineludible-muertos.webp?v=1', material: 'Madera endurecida', bcmt: 27,
        damage: [['punzante', 78, 98], ['hielo', 17, 22]], speed: 'Media', range: 30, durability: 186, weight: 6, itemLevel: 66, requires: 'Arquero',
        bonuses: [['Destreza', '+5'], ['Daño crítico', '+15%'], ['Chance de crítico', '+18%']],
      },
      {
        name: 'Carga poderosa de los muertos vivientes', category: 'Hacha', icon: '/armas/carga-poderosa-muertos.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['cortante', 285, 315], ['hielo', 30, 30]], speed: 'Media', range: 0, durability: 202, weight: 15, itemLevel: 66, requires: 'Bárbaro',
        bonuses: [['Constitución', '+6'], ['Velocidad de ataque', '+5%'], ['Chance de crítico', '+32%']],
      },
      {
        name: 'Embestida poderosa de Evendim', category: 'Martillo', icon: '/armas/embestida-poderosa-evendim.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['aplastante', 444, 508], ['hielo', 30, 30]], speed: 'Muy lenta', range: 0, durability: 202, weight: 15, itemLevel: 67, requires: 'Bárbaro',
        bonuses: [['Fuerza', '+6'], ['Velocidad de ataque', '+5%'], ['Chance de crítico', '+32%']],
      },
      {
        name: 'Filo sombrío de los muertos vivos', category: 'Espada', icon: '/armas/filo-sombrio-muertos.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['cortante', 180, 200], ['aplastante', 20, 30], ['fuego', 20, 20]], speed: 'Media', range: 0, durability: 202, weight: 8, itemLevel: 64, requires: 'Guerrero',
        bonuses: [['Fuerza', '+5'], ['Chance de crítico', '+32%']],
      },
    ],
  },
  {
    id: 'thorkul',
    name: 'Thorkul',
    realm: 'azul',
    loot: {
      esencia: 'Esencia pútrida de Thorkul',
      raro: 'Músculo de corazón de Thorkul',
      x25: 'Colmillo afilado de Thorkul',
      x60: 'Punta de púa de Thorkul',
      x180: 'Piel gruesa de Thorkul',
    },
    weapons: [
      {
        name: 'Aliento desintegrador de Thorkul', category: 'Báculo', icon: '/armas/aliento-desintegrador-thorkul.webp?v=1', material: 'Acero fino', bcmt: 21,
        damage: [['fuego', 11, 16], ['hielo', 52, 69]], speed: 'Media', range: 30, durability: 202, weight: 6, itemLevel: 72, requires: 'Mago',
        bonuses: [['Velocidad de invocación', '+5%'], ['Inteligencia', '+7'], ['Velocidad de ataque', '+5%'], ['Chance de crítico', '+16%']],
      },
      {
        name: 'Acometida precisa de Thorkul', category: 'Arco Corto', icon: '/armas/acometida-precisa-thorkul.webp?v=1', material: 'Madera endurecida', bcmt: 27,
        damage: [['punzante', 58, 74], ['aplastante', 19, 24]], speed: 'Rápida', range: 25, durability: 186, weight: 6, itemLevel: 70, requires: 'Arquero',
        bonuses: [['Destreza', '+5'], ['Rango de ataque', '+5%'], ['Concentración', '+5'], ['Chance de crítico', '+18%']],
      },
      {
        name: 'Quijada asesina de Thorkul', category: 'Espada', icon: '/armas/quijada-asesina-thorkul.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['cortante', 368, 403], ['punzante', 30, 30], ['hielo', 25, 25]], speed: 'Lenta', range: 0, durability: 202, weight: 15, itemLevel: 71, requires: 'Bárbaro',
        bonuses: [['Fuerza', '+5'], ['Constitución', '+3'], ['Chance de crítico', '+32%']],
      },
      {
        name: 'Púa asesina de Thorkul', category: 'Lanza', icon: '/armas/pua-asesina-thorkul.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['punzante', 358, 398], ['aplastante', 30, 30]], speed: 'Lenta', range: 2, durability: 202, weight: 15, itemLevel: 67, requires: 'Bárbaro',
        bonuses: [['Fuerza', '+6'], ['Velocidad de ataque', '+5%'], ['Daño crítico', '+10%'], ['Chance de crítico', '+32%']],
      },
      {
        name: 'Embestida de Thorkul', category: 'Martillo', icon: '/armas/embestida-thorkul.webp?v=1', material: 'Acero fino', bcmt: 41,
        damage: [['cortante', 30, 30], ['punzante', 108, 126], ['aplastante', 150, 185]], speed: 'Lenta', range: 0, durability: 202, weight: 8, itemLevel: 67, requires: 'Guerrero',
        bonuses: [['Fuerza', '+5'], ['Velocidad de ataque', '+5%'], ['Chance de crítico', '+32%']],
      },
    ],
  },
];
