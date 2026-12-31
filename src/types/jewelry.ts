export type JewelrySlot = 'anillo1' | 'anillo2' | 'amuleto';

export type JewelryBonusType =
  | 'dano_punzante' | 'dano_aplastante' | 'dano_cortante'
  | 'dano_electrico' | 'dano_hielo' | 'dano_fuego'
  | 'vida' | 'mana'
  | 'STR' | 'DXT' | 'INT' | 'CON' | 'CONC'
  | 'classAttribute'
  | 'attackSpeed' | 'castSpeed'
  | 'weaponDmgPct'
  | 'critChance'
  | 'reduccionMelee' | 'reduccionRango'
  | 'bonusCuracion' | 'duracionPoder';

export interface JewelryBonus {
  type: JewelryBonusType;
  value: number;
}

export interface JewelryPiece {
  slot: JewelrySlot;
  bonuses: JewelryBonus[];  // máx JEWELRY_MAX_BONUSES (4)
}

export type JewelrySet = Record<JewelrySlot, JewelryPiece>;

/** Tipo de slot genérico para el catálogo (sin distinción anillo1/anillo2) */
export type JewelryItemSlot = 'anillo' | 'amuleto';

/** Pieza de joyería catalogable (para la página /joyeria) */
export interface JewelryItem {
  id: string;
  nombre: string;
  slot: JewelryItemSlot;
  /** Miniatura del juego (solo precargadas); sin definir se usa el ícono genérico del slot */
  icon?: string;
  bonuses: JewelryBonus[];
  notas: string;
  isDefault: boolean;
  createdAt: string;
}
