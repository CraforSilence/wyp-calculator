/**
 * Daño (+X) de las armas crafteadas según material, calidad y rareza.
 *
 * Guerrero: tabla del juego, aditiva exacta en las 60 celdas.
 * Arcos: misma suma × 0.8 redondeado para abajo. Ajustado a 19 tooltips reales (13 combinaciones,
 * 0 fallos). La columna Común no tiene ningún dato real y la base de Madera reforzada puede ser 31 o 32.
 * Detalle, pendientes y cómo agregar datos: docs/CRAFTEO.md.
 */

export const QUALITIES = [
  { name: 'Común', bonus: 0 },
  { name: 'Mejorado', bonus: 4 },
  { name: 'Superior', bonus: 8 },
  { name: 'Gran', bonus: 10 },
  { name: 'Maestre', bonus: 15 },
] as const;

// Mismos nombres que la rareza de las armas, así toman los colores de Badge
export const RARITIES = [
  { name: 'Mágica', bonus: 0 },
  { name: 'Épica', bonus: 4 },
  { name: 'Legendaria', bonus: 6 },
] as const;

export type CraftQuality = { name: string; bonus: number };
export type CraftRarity = { name: string; bonus: number };

// Armaduras: la calidad suma mucho menos y la rareza no cambia nada (21 tooltips, 2026-12-16).
// Mejorado no tiene ningún tooltip: +1 sale del patrón 0 / ? / 2 / 3 / 4.
export const ARMOR_QUALITIES: CraftQuality[] = [
  { name: 'Común', bonus: 0 },
  { name: 'Mejorado', bonus: 1 },
  { name: 'Superior', bonus: 2 },
  { name: 'Gran', bonus: 3 },
  { name: 'Maestre', bonus: 4 },
];
export const ANY_RARITY = 'Cualquier rareza';

/** estimated: no hay ningún tooltip de ese material, toda la tabla sale de la fórmula. */
export type CraftMaterial = { name: string; base: number; note?: string; estimated?: boolean };

export type CraftFamily = {
  id: 'guerrero' | 'arco' | 'baculo' | 'baculo-metal' | 'armadura-metal' | 'armadura-tela';
  /** Qué número del tooltip es el (+X): el de Daño (armas) o el de Armadura. */
  stat?: 'Daño' | 'Armadura';
  /** Calidades y rarezas propias (si faltan, las de armas). Una sola rareza = la rareza no influye. */
  qualities?: readonly CraftQuality[];
  rarities?: readonly CraftRarity[];
  /** Pestaña: las familias con el mismo label comparten pestaña y se eligen con `variant`. */
  label: string;
  /** Sub-selector dentro de la pestaña (báculos: Madera / Metal). */
  variant?: string;
  icon: string;
  materials: CraftMaterial[];
  /** Multiplicador sobre la suma (1 = sin cambio). */
  factor: number;
  /** Calidades sin datos reales: las celdas salen solo de la fórmula. */
  estimatedQualities: string[];
};

export const CRAFT_FAMILIES: CraftFamily[] = [
  {
    id: 'guerrero',
    label: 'Armas',
    icon: '/icons/armas/espada.svg',
    factor: 1,
    estimatedQualities: [],
    materials: [
      { name: 'Acero', base: 14 },
      { name: 'Acero fino', base: 22 },
      { name: 'Aleación de acero', base: 30 },
      { name: 'Xymerald', base: 42 },
    ],
  },
  {
    id: 'arco',
    label: 'Arcos',
    icon: '/icons/armas/arco-largo.svg',
    factor: 0.8,
    estimatedQualities: ['Común'],
    materials: [
      { name: 'Madera fina', base: 7 },
      { name: 'Madera endurecida', base: 15 },
      { name: 'Madera endurecida fina', base: 23 },
      { name: 'Madera reforzada', base: 31, note: 'Base sin confirmar (31 o 32).' },
      { name: 'Lámina de Xymerald', base: 43 },
    ],
  },
  {
    // ×0.5: ajustado a 14 tooltips de báculos de madera crafteados (9 combinaciones), 0 fallos.
    // Capturas en Regnum/Crafting/Screen baculos (2026-12-16) + las 5 de antes.
    id: 'baculo',
    label: 'Báculos',
    variant: 'Madera',
    icon: '/icons/armas/baculo.svg',
    factor: 0.5,
    estimatedQualities: ['Común'],
    materials: [
      { name: 'Madera fina', base: 7 },
      { name: 'Madera endurecida', base: 15 },
      { name: 'Madera endurecida fina', base: 23 },
      { name: 'Madera reforzada', base: 31, estimated: true },
      { name: 'Lámina de Xymerald', base: 43 },
    ],
  },
  {
    // Báculos de metal: no hay ningún tooltip de un báculo de metal crafteado. Las bases salen de
    // báculos de jefes (Maestre Épica): Acero fino +21 → 23, Aleación +25 → 31, un punto más que en
    // guerrero. Acero y Xymerald siguen ese mismo +1 sin ningún dato. Ver docs/CRAFTEO.md.
    id: 'baculo-metal',
    label: 'Báculos',
    variant: 'Metal',
    icon: '/icons/armas/baculo.svg',
    factor: 0.5,
    estimatedQualities: ['Común'],
    materials: [
      { name: 'Acero', base: 15, estimated: true },
      { name: 'Acero fino', base: 23, estimated: true, note: 'Base sacada de báculos de superjefes.' },
      { name: 'Aleación de acero', base: 31, estimated: true, note: 'Base sacada de báculos de dragón.' },
      { name: 'Xymerald', base: 43, estimated: true },
    ],
  },
  {
    // Armaduras de metal: 13 tooltips (Acero, Acero fino, Aleación), 0 fallos. Rareza indistinta:
    // Aleación Maestre Mágica y Épica dan +10, Gran Mágica y Épica +9. Bases +2 por material, como las telas.
    // Xymerald sin datos: en armas el salto a Xymerald es ×1,5 (+12 en vez de +8), por eso 9 y no 8.
    id: 'armadura-metal',
    label: 'Armaduras',
    variant: 'Metal',
    stat: 'Armadura',
    icon: '/icons/pechera.svg',
    factor: 1,
    qualities: ARMOR_QUALITIES,
    rarities: [{ name: ANY_RARITY, bonus: 0 }],
    estimatedQualities: ['Mejorado'],
    materials: [
      { name: 'Acero', base: 2 },
      { name: 'Acero fino', base: 4 },
      { name: 'Aleación de acero', base: 6 },
      { name: 'Xymerald', base: 9, estimated: true, note: 'Base sin confirmar (8 o 9).' },
    ],
  },
  {
    // Armaduras de tela: 8 tooltips (Tela, Tela fina, Tejido etéreo), 0 fallos. Seda real y Tejido de
    // Xymerald siguen el mismo patrón que los metales, sin ningún dato.
    id: 'armadura-tela',
    label: 'Armaduras',
    variant: 'Tela',
    stat: 'Armadura',
    icon: '/icons/pechera.svg',
    factor: 1,
    qualities: ARMOR_QUALITIES,
    rarities: [{ name: ANY_RARITY, bonus: 0 }],
    estimatedQualities: ['Mejorado'],
    materials: [
      { name: 'Tela', base: 0 },
      { name: 'Tela fina', base: 2 },
      { name: 'Tejido etéreo', base: 4 },
      { name: 'Seda real', base: 6, estimated: true },
      { name: 'Tejido de Xymerald', base: 9, estimated: true, note: 'Base sin confirmar (8 o 9).' },
    ],
  },
];

export const familyQualities = (f: CraftFamily): readonly CraftQuality[] => f.qualities ?? QUALITIES;
export const familyRarities = (f: CraftFamily): readonly CraftRarity[] => f.rarities ?? RARITIES;
/** La rareza no cambia el (+X) en esta familia (armaduras). */
export const rarityIgnored = (f: CraftFamily) => familyRarities(f).length === 1;

export function craftDamage(family: CraftFamily, base: number, quality: number, rarity: number): number {
  return Math.floor(family.factor * (base + quality + rarity) + 1e-9);
}
