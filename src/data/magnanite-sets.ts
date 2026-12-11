// Crafteo de las armaduras de Magnanita (sets "Ancestral" en el cliente en inglés).
// Fuente: capturas del juego (cliente en inglés) pasadas por el usuario el 2026-12-11.
//
// Todas las piezas piden 1 Kit de armadura básico + N Lingotes de magnanita, nivel de crafting 9,
// 100% de éxito y 0 de experiencia. Cada lingote suma 15.000 de costo y 100.000 s (1 d 03:46:40)
// de tiempo, sin excepciones (el casco de Caballero cuesta 45.000, confirmado por el usuario).

import type { ArmorSlot } from '@/types/armor';
import type { Clase } from '@/types/character';

export type MagnanitePiece = {
  slot: ArmorSlot;
  ingots: number;
  /** Tiempo de crafteo en segundos */
  seconds: number;
  cost: number;
};

// Tooltip de la pieza principal (pechera o túnica). Protecciones, armadura y bonus de set se
// leen de DEFAULT_ARMOR_SETS (armorId), que coincide con las capturas del 2026-12-11.
export type MagnaniteChest = {
  durability: number;
  weight: number;
  itemLevel: number;
  /** Ranuras de mejora de la pechera/túnica */
  upgrades: number;
};

export type MagnaniteSet = {
  subclase: string;
  clase: Clase;
  armorId: string;
  chest: MagnaniteChest;
  pieces: MagnanitePiece[];
};

// Común a todas las piezas que se vieron
export const MAGNANITE_ITEM = { requiredLevel: 55, paintChannels: 'A, B', accountBound: true };

const HEAVY: MagnaniteChest = { durability: 270, weight: 23, itemLevel: 74, upgrades: 4 };
const ROBE: MagnaniteChest = { durability: 270, weight: 9, itemLevel: 74, upgrades: 7 };

export const INGOT_COST = 15000;
export const INGOT_SECONDS = 100000;

export const MAGNANITE_FACTS = { craftingLevel: 9, success: 100, exp: 0 };

const p = (slot: ArmorSlot, ingots: number): MagnanitePiece => ({
  slot,
  ingots,
  seconds: ingots * INGOT_SECONDS,
  cost: ingots * INGOT_COST,
});

// Cazador, Tirador y Bárbaro: mismas piezas y cantidades
const LIGHT = (): MagnanitePiece[] => [p('pechera', 7), p('casco', 3), p('guanteletes', 3), p('hombreras', 3), p('perneras', 4)];
// Conjurador y Brujo
const MAGE = (): MagnanitePiece[] => [p('tunica', 8), p('casco', 6), p('guanteletes', 2), p('brazalete', 4)];

export const MAGNANITE_SETS: MagnaniteSet[] = [
  { subclase: 'Caballero', clase: 'Guerrero', armorId: 'magnantias-caballero', chest: HEAVY, pieces: [
    p('pechera', 6), p('casco', 3), p('guanteletes', 2), p('hombreras', 2), p('perneras', 4), p('escudo', 4),
  ] },
  { subclase: 'Bárbaro', clase: 'Guerrero', armorId: 'magnantias-barbaro', chest: HEAVY, pieces: LIGHT() },
  { subclase: 'Cazador', clase: 'Arquero', armorId: 'magnantias-cazador', chest: HEAVY, pieces: LIGHT() },
  { subclase: 'Tirador', clase: 'Arquero', armorId: 'magnantias-tirador', chest: HEAVY, pieces: LIGHT() },
  { subclase: 'Conjurador', clase: 'Mago', armorId: 'magnantias-conjurador', chest: ROBE, pieces: MAGE() },
  { subclase: 'Brujo', clase: 'Mago', armorId: 'magnantias-brujo', chest: ROBE, pieces: MAGE() },
];

/** "8 d 02:26:40", como lo muestra el juego */
export function formatCraftTime(totalSeconds: number): string {
  const d = Math.floor(totalSeconds / 86400);
  const rest = totalSeconds % 86400;
  const hh = String(Math.floor(rest / 3600)).padStart(2, '0');
  const mm = String(Math.floor((rest % 3600) / 60)).padStart(2, '0');
  const ss = String(rest % 60).padStart(2, '0');
  return `${d} d ${hh}:${mm}:${ss}`;
}
