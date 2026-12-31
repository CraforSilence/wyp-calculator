import type { SimulationResult } from '@/types/simulation';
import type { Subclase } from '@/types/character';
import type { JewelryBonusType } from '@/types/jewelry';

/**
 * Golpes con que se compara: con 10, un crítico de más hace ganar al peor build. Todas usan la misma
 * semilla, así que reciben el mismo sorteo.
 */
export const COMPARE_HITS = 5000;
export const COMPARE_SEED = 20261231;
/** Simulaciones guardadas como máximo en cada pregunta (ofensiva y defensiva). */
export const MAX_SAVED = 8;

export type SimSide = 'ofensiva' | 'defensiva';

/** Huella corta de un dato, para saber si cambió. */
export function signature(...inputs: unknown[]): string {
  let h = 5381;
  for (const c of JSON.stringify(inputs)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

/** Lo que puede cambiar entre dos simulaciones, en el orden en que se muestra. */
export const SIM_PARTS = ['subclase', 'arma', 'flechas', 'atributos', 'joyeria', 'armadura', 'enemigo', 'atributoEnemigo', 'joyeriaEnemiga', 'poderes'] as const;
export type SimPart = (typeof SIM_PARTS)[number];

/** Una simulación con todo lo que hace falta para compararla después, aunque el Build ya sea otro. */
export interface SimSnapshot {
  id: string;
  /** Huella de cada parte, para decir qué cambió */
  partes: Partial<Record<SimPart, string>>;
  atacante: Subclase;
  defensor: Subclase;
  arma: string;
  /** Vacío: sin armadura */
  armadura: string;
  flechas?: string;
  /** Atributo principal del que pega */
  atributo: { stat: 'STR' | 'DXT' | 'INT'; valor: number };
  joyeria: Partial<Record<JewelryBonusType, number>>;
  joyeriaEnemiga: Partial<Record<JewelryBonusType, number>>;
  poderes: { es: string; en: string; nivel: number }[];
  promedio: number;
  normal: number;
  critico: number;
  /** Daño por segundo después de las defensas */
  dps: number;
  critPct: number;
  /** Los 10 golpes de la simulación */
  golpes: { d: number; c?: 1 }[];
}

export interface SavedSim extends SimSnapshot {
  lado: SimSide;
  nombre: string;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Los números que se comparan, a partir de la simulación larga. */
export function compareStats(long: SimulationResult, hitsPerSecond: number): Pick<SimSnapshot, 'promedio' | 'normal' | 'critico' | 'dps'> {
  const avg = (crit: boolean) => {
    const hits = long.hits.filter((h) => h.isCrit === crit);
    return hits.length ? round1(hits.reduce((s, h) => s + h.finalDamage, 0) / hits.length) : 0;
  };
  return { promedio: long.averageDamage, normal: avg(false), critico: avg(true), dps: round1(long.averageDamage * hitsPerSecond) };
}

/** Qué partes son distintas entre dos simulaciones. */
export function changedParts(a: SimSnapshot, b: SimSnapshot): SimPart[] {
  return SIM_PARTS.filter((p) => (a.partes[p] ?? '') !== (b.partes[p] ?? ''));
}

/** Diferencia en % contra la referencia. null si la referencia no hace daño. */
export function diffPct(value: number, reference: number): number | null {
  return reference > 0 ? round1((value / reference - 1) * 100) : null;
}

/** Nombre que no se repita: "Martillo", "Martillo (2)"… */
export function uniqueName(name: string, taken: string[]): string {
  if (!taken.includes(name)) return name;
  let n = 2;
  while (taken.includes(`${name} (${n})`)) n++;
  return `${name} (${n})`;
}
