// Joyas de jefes, de eventos y del mercader: datos del ítem y receta en un solo lugar. De acá salen las precargadas
// de /joyeria (default-jewelry.ts) y la pestaña Joyería de Crafteo.
// Fuente: capturas del juego (Craftmaster) y tarjetas que pasó el usuario, 2026-12-31. Ver docs/PRECARGADOS.md.

import type { JewelryBonus, JewelryItem, JewelryItemSlot } from '@/types/jewelry';
import type { RecipeItem } from './boss-weapons';
import { SUPERBOSSES, type Realm, type SuperbossId } from './superbosses';

export type SourceJewel = {
  /** No cambiar: lo usan las joyas ocultas y editadas de cada usuario */
  id: string;
  nombre: string;
  slot: JewelryItemSlot;
  bonuses: JewelryBonus[];
  /** Texto del tooltip */
  description?: string;
  /** Gramos */
  weight: number;
  itemLevel?: number;
  reqLevel: number;
  /** "Vinculado a la cuenta" */
  bound?: boolean;
  recipe?: RecipeItem[];
  craft?: { cost: number; seconds: number; level: number; success: number };
  /** Precio en oro (solo mercader) */
  gold?: number;
};

export type JewelCategoryId = 'warmaster' | 'epicos' | 'halloween' | 'fuerte' | 'momo' | 'aquantis' | 'supremus';

/** Categorías de las joyas precargadas, en el orden de los filtros de /joyeria (las definió el usuario). */
export const JEWEL_CATEGORIES: { id: JewelCategoryId; label: string; detail?: string }[] = [
  { id: 'warmaster', label: 'Warmaster' },
  { id: 'epicos', label: 'Épicos', detail: 'Daen-Rha - Evendim - Thorkul' },
  { id: 'halloween', label: 'Halloween', detail: 'Vare Eidahan' },
  { id: 'fuerte', label: 'Fuerte', detail: 'Trelleborg - Algaros - Menirah' },
  { id: 'momo', label: 'Momo' },
  { id: 'aquantis', label: 'Aquantis' },
  { id: 'supremus', label: 'Supremus', detail: 'Campeonato de Fútbol 2026' },
];

export type JewelSource = {
  id: string;
  category: JewelCategoryId;
  name: string;
  /** Pinta la tarjeta con el color del reino del jefe */
  realm?: Realm;
  intro: string;
  /** De dónde sale, para las notas de la joya precargada */
  nota: string;
  /** La captura corta el nombre de algún material */
  namesCut?: boolean;
  jewels: SourceJewel[];
};

const loot = (name: string, qty: number): RecipeItem => ({ name, qty, loot: true });
const common = (name: string, qty: number): RecipeItem => ({ name, qty, loot: false });

type Jewel = Omit<SourceJewel, 'weight' | 'reqLevel' | 'recipe' | 'craft'>;

/** Las nueve joyas de superjefes piden las mismas cantidades, cada una con el botín del suyo. */
function superboss(id: SuperbossId, jewels: Jewel[]): JewelSource {
  const { name, realm, loot: l } = SUPERBOSSES[id];
  const recipe = [
    common('Encantamiento', 20), loot(l.x25, 45), loot(l.x180, 300), loot(l.esencia, 2),
    common('Lingote de acero fino', 5), loot(l.x60, 100), loot(l.raro, 6),
  ];
  return {
    id, name, realm, category: 'epicos',
    intro: 'Dos anillos y un amuleto épicos por superjefe. Las tres joyas piden lo mismo.',
    nota: `${name}. Se craftea.`,
    jewels: jewels.map((j) => ({
      ...j, weight: j.slot === 'anillo' ? 5 : 20, reqLevel: 50, recipe,
      craft: { cost: 250000, seconds: 2 * 3600, level: 9, success: 80 },
    })),
  };
}

const vareRecipe = [loot('Lingote de aleación especial', 1), loot('Esencia Nigromántica', 16), loot('Piel de Dragón Zombi', 12)];
const vareCraft = { cost: 90000, seconds: 5, level: 9, success: 100 };

const momoRecipe = [
  common('Encantamiento', 3), loot('Cuerno de Momo', 25), loot('Tela de Momo', 70),
  common('Lingote de acero fino', 1), loot('Pelo de Momo', 30), loot('Alma de Momo', 1),
];
const momoCraft = { cost: 50000, seconds: 3600, level: 8, success: 100 };

const supremusRecipe = (emblemas: number, qty: number) => [
  loot('Emblema de Torneo 2026', emblemas), common('Carbón etéreo', qty), common('Magnanita', qty), common('Encantamiento', 1),
];

const merchant = (id: string, nombre: string, slot: JewelryItemSlot, bonuses: JewelryBonus[]): SourceJewel => ({
  id: `mercader-${id}`, nombre, slot, bonuses, reqLevel: 50,
  weight: slot === 'anillo' ? 5 : 15, gold: slot === 'anillo' ? 3000000 : 6000000,
});

export const JEWEL_SOURCES: JewelSource[] = [
  superboss('daen', [
    {
      id: 'daen-furia-ignea', nombre: 'Anillo de furia ígnea', slot: 'anillo', itemLevel: 50,
      description: 'Este anillo canaliza la furia contenida en años de guerra y venganza.',
      bonuses: [{ type: 'dano_fuego', value: 34 }, { type: 'STR', value: 6 }],
    },
    {
      id: 'daen-nomade', nombre: 'Anillo del nómade', slot: 'anillo', itemLevel: 50,
      bonuses: [{ type: 'CONC', value: 6 }, { type: 'critChance', value: 34 }],
    },
    {
      id: 'daen-hijo-del-sol', nombre: 'Amuleto de hijo del sol', slot: 'amuleto', itemLevel: 149,
      description: 'Este amuleto contiene todo el fuego vital del alma de Daen Rha.',
      bonuses: [{ type: 'DXT', value: 10 }, { type: 'vida', value: 250 }],
    },
  ]),
  superboss('evendim', [
    {
      id: 'evendim-toque-putrefacto', nombre: 'Anillo de toque putrefacto', slot: 'anillo', itemLevel: 50,
      description: 'El halo helado de este anillo recuerda el frío roce de una mano sin vida.',
      bonuses: [{ type: 'dano_electrico', value: 34 }, { type: 'critChance', value: 34 }],
    },
    {
      id: 'evendim-energia-asombrosa', nombre: 'Anillo de energía asombrosa', slot: 'anillo', itemLevel: 139,
      description: 'Una carga de energía magnética recorre el cuerpo al hacer contacto con este anillo.',
      bonuses: [{ type: 'mana', value: 175 }, { type: 'CONC', value: 6 }],
    },
    {
      id: 'evendim-esencia-espiritual', nombre: 'Amuleto de esencia espiritual', slot: 'amuleto', itemLevel: 149,
      description: 'Este amuleto contiene toda la vitalidad sobrenatural del alma eterna de Evendim.',
      bonuses: [{ type: 'vida', value: 250 }, { type: 'INT', value: 10 }],
    },
  ]),
  superboss('thorkul', [
    {
      id: 'thorkul-acometida-poderosa', nombre: 'Anillo de acometida poderosa', slot: 'anillo', itemLevel: 132,
      description: 'Una carga de energía y fuerza recorre el cuerpo al hacer contacto con este anillo.',
      bonuses: [{ type: 'mana', value: 175 }, { type: 'dano_hielo', value: 34 }],
    },
    {
      id: 'thorkul-tierra', nombre: 'Anillo de la tierra', slot: 'anillo', itemLevel: 50,
      description: 'Este anillo logra una comunión especial con la tierra, canalizando sus propiedades.',
      bonuses: [{ type: 'CONC', value: 6 }, { type: 'critChance', value: 34 }],
    },
    {
      id: 'thorkul-piel-petrea', nombre: 'Piel pétrea de Thorkul', slot: 'amuleto', itemLevel: 149,
      description: 'Este amuleto confiere el poder y la resistencia naturales de Thorkul.',
      bonuses: [{ type: 'vida', value: 250 }, { type: 'STR', value: 10 }],
    },
  ]),
  {
    id: 'vare', category: 'halloween', name: 'Vare Eidahan', nota: 'Vare Eidahan. Se craftea.', namesCut: true,
    intro: 'Dos amuletos con la misma receta: uno protege del daño a distancia y el otro del cuerpo a cuerpo.',
    jewels: [
      {
        id: 'vare-sepulcral', nombre: 'Amuleto Sepulcral de Vare Eidahan', slot: 'amuleto', weight: 150, itemLevel: 136, reqLevel: 40, bound: true,
        description: 'Este amuleto está formado por tres calaveras hechas de una aleación de acero desconocida, potenciadas con una bufanda confeccionada con los harapos del nigromante para dar a su dueño la tenacidad necesaria para enfrentar la muerte, incluso ante enemigos lejanos.',
        bonuses: [{ type: 'classAttribute', value: 9 }, { type: 'vida', value: 230 }, { type: 'reduccionRango', value: 5 }],
        recipe: vareRecipe, craft: vareCraft,
      },
      {
        id: 'vare-radiante', nombre: 'Amuleto Radiante de Vare Eidahan', slot: 'amuleto', weight: 150, itemLevel: 136, reqLevel: 40, bound: true,
        description: 'Este amuleto, con calaveras hechas de una aleación de acero desconocida que emanan una oscuridad que ni la luz más brillante logra disipar y un collar trenzado de piel de dragón, concede a quien lo posee tenacidad contra la muerte.',
        bonuses: [{ type: 'classAttribute', value: 9 }, { type: 'vida', value: 230 }, { type: 'reduccionMelee', value: 5 }],
        recipe: vareRecipe, craft: vareCraft,
      },
    ],
  },
  {
    id: 'aquantis', category: 'aquantis', name: 'Aquantis', nota: 'Aquantis. Se craftea.',
    intro: 'Un anillo con el botín del Aquantis Soberano.',
    jewels: [
      {
        id: 'aquantis-profundidad', nombre: 'Anillo de la Profundidad del Mar', slot: 'anillo', weight: 10, itemLevel: 50, reqLevel: 50,
        description: 'Este anillo concentra el vigor y la constancia de las corrientes en la profundidad del mar.',
        bonuses: [{ type: 'dano_hielo', value: 29 }, { type: 'classAttribute', value: 4 }],
        recipe: [loot('Corazón de Aquantis Soberano', 20), loot('Ojo de Aquantis Soberano', 5), common('Aliento de alma antigua', 1)],
        craft: { cost: 250000, seconds: 5, level: 9, success: 80 },
      },
    ],
  },
  {
    id: 'momo', category: 'momo', name: 'Rey Momo', nota: 'Rey Momo. Se craftea.',
    intro: 'Dos anillos con la misma receta. Se craftean desde el nivel de crafting 8.',
    jewels: [
      {
        id: 'momo-tenacidad', nombre: 'Anillo de tenacidad de Rey Momo', slot: 'anillo', weight: 5, itemLevel: 88, reqLevel: 55,
        description: 'Este anillo envuelve a quien lo porte con la tenacidad de Rey Momo.',
        bonuses: [{ type: 'mana', value: 125 }, { type: 'castSpeed', value: 6 }],
        recipe: momoRecipe, craft: momoCraft,
      },
      {
        id: 'momo-coraje', nombre: 'Anillo de coraje de Rey Momo', slot: 'anillo', weight: 5, itemLevel: 113, reqLevel: 55,
        description: 'Este anillo envuelve a quien lo porte con el coraje de Rey Momo.',
        bonuses: [{ type: 'dano_aplastante', value: 30 }, { type: 'vida', value: 150 }],
        recipe: momoRecipe, craft: momoCraft,
      },
    ],
  },
  {
    id: 'supremus', category: 'supremus', name: 'Supremus', nota: 'Supremus (Campeonato de Fútbol 2026). Se craftea.',
    intro: 'Un anillo y un amuleto de nivel 60 del Campeonato de Fútbol 2026. Los emblemas salen de ese evento.',
    jewels: [
      {
        id: 'supremus-anillo', nombre: 'Anillo Supremus', slot: 'anillo', weight: 5, itemLevel: 131, reqLevel: 60,
        description: 'Ítem obtenido exclusivamente en el Campeonato de Fútbol 2026.',
        bonuses: [{ type: 'mana', value: 75 }, { type: 'weaponDmgPct', value: 5 }, { type: 'classAttribute', value: 10 }, { type: 'vida', value: 75 }],
        recipe: supremusRecipe(1, 200), craft: { cost: 15000, seconds: 40 * 60, level: 9, success: 100 },
      },
      {
        id: 'supremus-amuleto', nombre: 'Amuleto Supremus', slot: 'amuleto', weight: 20, itemLevel: 247, reqLevel: 60,
        description: 'Ítem obtenido exclusivamente en el Campeonato de Fútbol 2026.',
        bonuses: [{ type: 'mana', value: 200 }, { type: 'vida', value: 275 }, { type: 'dano_electrico', value: 43 }],
        recipe: supremusRecipe(2, 250), craft: { cost: 20000, seconds: 80 * 60, level: 9, success: 100 },
      },
    ],
  },
  {
    id: 'mercader', category: 'fuerte', name: 'Mercader', nota: 'Mercader (Trelleborg, Algaros, Menirah).',
    intro: 'No se craftean: se compran con oro al mercader de Trelleborg, Algaros o Menirah.',
    jewels: [
      merchant('energetico', 'Anillo Energético', 'anillo', [{ type: 'castSpeed', value: 3 }, { type: 'mana', value: 75 }]),
      merchant('antiguo', 'Anillo Antiguo', 'anillo', [{ type: 'reduccionMelee', value: 3 }, { type: 'classAttribute', value: 3 }]),
      merchant('dureza', 'Anillo de la Dureza', 'anillo', [{ type: 'reduccionMelee', value: 3 }, { type: 'vida', value: 75 }]),
      merchant('rapidez', 'Anillo de la Rapidez', 'anillo', [{ type: 'castSpeed', value: 3 }, { type: 'dano_cortante', value: 12 }]),
      merchant('cristalino', 'Anillo Cristalino', 'anillo', [{ type: 'dano_hielo', value: 12 }, { type: 'vida', value: 75 }]),
      merchant('brillante', 'Anillo Brillante', 'anillo', [{ type: 'dano_aplastante', value: 12 }, { type: 'critChance', value: 15 }]),
      merchant('carmesi', 'Amuleto Carmesí', 'amuleto', [{ type: 'dano_fuego', value: 20 }, { type: 'vida', value: 100 }]),
      merchant('tinieblas', 'Amuleto de las Tinieblas', 'amuleto', [{ type: 'duracionPoder', value: 7 }, { type: 'reduccionMelee', value: 5 }]),
      merchant('ceruleo', 'Amuleto Cerúleo', 'amuleto', [{ type: 'vida', value: 100 }, { type: 'reduccionRango', value: 5 }]),
    ],
  },
];

const priceNote = (gold?: number) => (gold ? ` Cuesta ${gold.toLocaleString('es-AR')} de oro.` : '');

/** Las mismas joyas con la forma de las precargadas de /joyeria. */
export const SOURCE_JEWELRY: JewelryItem[] = JEWEL_SOURCES.flatMap((s) => s.jewels.map((j) => ({
  id: j.id,
  nombre: j.nombre,
  slot: j.slot,
  icon: jewelIcon(j.id),
  bonuses: j.bonuses,
  notas: `${s.nota} Requiere nivel ${j.reqLevel}. Peso ${j.weight} g.${priceNote(j.gold)}`,
  isDefault: true,
  createdAt: '2026-12-31T00:00:00.000Z',
})));

export function jewelIcon(id: string): string {
  return `/joyeria/${id}.webp?v=1`;
}

/** Categoría de una joya precargada, por su id. Las propias no tienen. */
export function jewelCategory(id: string) {
  const cat = id.startsWith('warmaster-') ? 'warmaster' : JEWEL_SOURCES.find((s) => s.jewels.some((j) => j.id === id))?.category;
  return JEWEL_CATEGORIES.find((c) => c.id === cat);
}

/** De dónde sale una joya precargada, por su id (las notas las puede editar el usuario). */
export const jewelSourceName = (id: string) => JEWEL_SOURCES.find((s) => s.jewels.some((j) => j.id === id))?.name;
