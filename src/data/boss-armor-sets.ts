// Crafteo de los sets de armadura de los superjefes Thorkul, Daen-Rha y Evendim (capturas del juego,
// versión definitiva, 2026-12-22: Regnum/Crafting/Armaduras ZG Bosses).
// Los stats de cada pieza salen de los sets precargados (default-armor.ts); acá va lo que no está allá:
// receta, tiempo, costo, peso, nivel de ítem y las flechas.
// Las recetas dependen solo de la pieza: los tres jefes piden las mismas cantidades, cada uno con su botín
// (los mismos 5 materiales de sus armas, ver boss-weapons.ts).

import type { ArmorSlot } from '@/types/armor';
import type { Clase } from '@/types/character';
import type { DamageTypeName } from '@/types/weapon';
import { BOSSES, type Boss, type RecipeItem } from './boss-weapons';

export type BossArmorId = 'thorkul' | 'daen' | 'evendim';

/** Rol de cada material en la receta: el botín del jefe (Boss.loot) o un material común. */
type Role = keyof NonNullable<Boss['loot']> | 'tela' | 'tablon' | 'encantamiento' | 'lingote';

const COMMON: Partial<Record<Role, string>> = {
  tela: 'Tela fina de algodón',
  tablon: 'Tablón de madera endurecida',
  encantamiento: 'Encantamiento',
  lingote: 'Lingote de acero fino',
};

export type ArmorRecipe = { seconds: number; cost: number; items: [Role, number][] };

const hms = (h: number, m: number, s = 0) => h * 3600 + m * 60 + s;

// Orden del juego. Piezas: esencia, tela, x60, encantamiento, raro, lingote, x180, x25.
const piece = (seconds: number, cost: number, q: [number, number, number, number, number, number, number, number]): ArmorRecipe => ({
  seconds, cost,
  items: [['esencia', q[0]], ['tela', q[1]], ['x60', q[2]], ['encantamiento', q[3]], ['raro', q[4]], ['lingote', q[5]], ['x180', q[6]], ['x25', q[7]]],
});

export type BossArmorSlot = ArmorSlot | 'flecha';

export const BOSS_ARMOR_RECIPES: Record<BossArmorSlot, ArmorRecipe> = {
  pechera: piece(hms(1, 53, 20), 27000, [1, 8, 25, 8, 3, 8, 70, 5]),
  casco: piece(hms(1, 35), 23000, [1, 8, 20, 8, 3, 7, 60, 4]),
  perneras: piece(hms(1, 3, 20), 17000, [1, 8, 20, 6, 2, 4, 45, 4]),
  hombreras: piece(hms(1, 3, 20), 13000, [1, 6, 13, 6, 1, 3, 35, 3]),
  guanteletes: piece(hms(0, 50), 10000, [1, 6, 12, 6, 1, 3, 30, 2]),
  // Magos: los guantes de mago son su propia receta (más cara que los guanteletes)
  tunica: piece(hms(2, 0), 30000, [1, 10, 30, 10, 4, 6, 80, 6]),
  brazalete: piece(hms(1, 20), 15000, [1, 6, 15, 8, 1, 4, 40, 3]),
  // El escudo no lleva tela y va en el orden de las armas cuerpo a cuerpo
  escudo: {
    seconds: hms(1, 3, 20), cost: 17000,
    items: [['encantamiento', 6], ['x25', 4], ['x180', 45], ['esencia', 1], ['lingote', 10], ['x60', 20], ['raro', 2]],
  },
  // La flecha cambia la tela por tablón
  flecha: {
    seconds: hms(1, 3, 20), cost: 17000,
    items: [['esencia', 1], ['tablon', 4], ['x60', 20], ['encantamiento', 6], ['raro', 2], ['lingote', 6], ['x180', 45], ['x25', 4]],
  },
};

/** Guantes y sombrero de mago: misma ranura que guanteletes y yelmo, otra receta. */
export const MAGE_RECIPES: Partial<Record<ArmorSlot, ArmorRecipe>> = {
  casco: piece(hms(1, 43, 20), 26000, [1, 8, 25, 10, 3, 8, 65, 5]),
  guanteletes: piece(hms(1, 20), 19000, [1, 8, 20, 8, 2, 4, 55, 4]),
};

export function bossArmorRecipe(clase: Clase, slot: BossArmorSlot): ArmorRecipe {
  return (clase === 'Mago' && slot !== 'flecha' && MAGE_RECIPES[slot]) || BOSS_ARMOR_RECIPES[slot];
}

/** Materiales de una receta con el botín del jefe. */
export function bossArmorItems(bossId: BossArmorId, recipe: ArmorRecipe): RecipeItem[] {
  const loot = BOSSES.find((b) => b.id === bossId)!.loot!;
  return recipe.items.map(([role, qty]) => {
    const common = COMMON[role];
    return common
      ? { name: common, qty, loot: false }
      : { name: loot[role as keyof typeof loot], qty, loot: true };
  });
}

export type BossArmorPiece = {
  slot: ArmorSlot;
  /** Nombre en el juego sin el jefe: "Yelmo" → "Yelmo de Thorkul" */
  name: string;
  /** Peso en gramos */
  weight: number;
  itemLevel: number;
  durability: number;
  /** Lo que pide el tooltip ("Requiere Caballero Nivel 55") */
  requires: string;
};

// Piezas por clase, en el orden de la tabla. Pesos y niveles de Thorkul; las diferencias van en BOSS_ARMOR.
export const BOSS_ARMOR_PIECES: Record<Clase, BossArmorPiece[]> = {
  Guerrero: [
    { slot: 'pechera', name: 'Pechera', weight: 23000, itemLevel: 67, durability: 194, requires: 'Guerrero' },
    { slot: 'casco', name: 'Yelmo', weight: 5000, itemLevel: 67, durability: 194, requires: 'Guerrero' },
    { slot: 'perneras', name: 'Perneras', weight: 16000, itemLevel: 66, durability: 194, requires: 'Guerrero' },
    { slot: 'hombreras', name: 'Hombreras', weight: 5000, itemLevel: 66, durability: 194, requires: 'Guerrero' },
    { slot: 'guanteletes', name: 'Guanteletes', weight: 5000, itemLevel: 66, durability: 194, requires: 'Guerrero' },
    { slot: 'escudo', name: 'Escudo', weight: 8000, itemLevel: 63, durability: 194, requires: 'Caballero' },
  ],
  Arquero: [
    { slot: 'pechera', name: 'Pechera', weight: 18000, itemLevel: 67, durability: 194, requires: 'Arquero' },
    { slot: 'casco', name: 'Yelmo', weight: 5000, itemLevel: 67, durability: 194, requires: 'Arquero' },
    { slot: 'perneras', name: 'Perneras', weight: 13000, itemLevel: 66, durability: 194, requires: 'Arquero' },
    { slot: 'hombreras', name: 'Hombreras', weight: 4000, itemLevel: 66, durability: 194, requires: 'Arquero' },
    { slot: 'guanteletes', name: 'Guanteletes', weight: 4000, itemLevel: 66, durability: 194, requires: 'Arquero' },
  ],
  Mago: [
    { slot: 'tunica', name: 'Túnica', weight: 7000, itemLevel: 68, durability: 178, requires: 'Mago' },
    { slot: 'casco', name: 'Sombrero', weight: 1000, itemLevel: 65, durability: 178, requires: 'Mago' },
    { slot: 'guanteletes', name: 'Guantes', weight: 220, itemLevel: 64, durability: 178, requires: 'Mago' },
    { slot: 'brazalete', name: 'Brazalete', weight: 330, itemLevel: 64, durability: 178, requires: 'Mago' },
  ],
};

export type BossArrow = {
  name: string;
  /** Miniatura del juego */
  icon?: string;
  quality: string;
  damage: [DamageTypeName, number, number][];
  weight: number;
  itemLevel: number;
  bonuses: [string, string][];
};

export type BossArmorBoss = {
  id: BossArmorId;
  name: string;
  /** Diferencias con BOSS_ARMOR_PIECES en este jefe */
  overrides?: Partial<Record<Clase, Partial<Record<ArmorSlot, Partial<Pick<BossArmorPiece, 'weight' | 'itemLevel'>>>>>>;
  /** Flecha que se craftea con el mismo botín (Daen-Rha no tiene captura) */
  arrow?: BossArrow;
  /** Figura con el set puesto. Hay una sola por jefe (de una clase), y se muestra en las tres clases */
  render?: string;
};

const arrow = (name: string, icon: string, quality: string, magic: DamageTypeName): BossArrow => ({
  name, icon: `/armas/${icon}.webp?v=1`, quality, damage: [['punzante', 45, 60], [magic, 6, 9]], weight: 2, itemLevel: 61,
  bonuses: [['Chance de crítico', '+25%'], ['Velocidad de ataque', '+5%']],
});

export const BOSS_ARMOR: BossArmorBoss[] = [
  { id: 'thorkul', name: 'Thorkul', render: '/crafteo/armaduras/set-thorkul.webp?v=1', arrow: arrow('Mordida perforadora de Thorkul', 'mordida-perforadora-thorkul', 'Gran', 'hielo') },
  {
    id: 'daen', name: 'Daen-Rha', render: '/crafteo/armaduras/set-daen.webp?v=1',
    overrides: {
      Arquero: { pechera: { weight: 17000 }, casco: { weight: 4000 } },
      Mago: { casco: { itemLevel: 64 } },
    },
  },
  {
    id: 'evendim', name: 'Evendim', render: '/crafteo/armaduras/set-evendim.webp?v=1',
    overrides: { Arquero: { perneras: { weight: 12000 }, casco: { weight: 4000 } } },
    arrow: arrow('Garra mortal de Evendim', 'garra-mortal-evendim', 'Maestre', 'electrico'),
  },
];

/** Piezas de una clase con los datos propios del jefe. */
export function bossArmorPieces(boss: BossArmorBoss, clase: Clase): BossArmorPiece[] {
  return BOSS_ARMOR_PIECES[clase].map((p) => ({ ...p, ...boss.overrides?.[clase]?.[p.slot] }));
}

// Igual en todas las recetas
export const BOSS_ARMOR_FACTS = { craftingLevel: 9, success: 80, exp: 0 };
