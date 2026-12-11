// Simulador de mejora de material para armas: con el material, la calidad y la rareza calcula el
// (+X) actual (fijo) y el que queda con el material siguiente y con el último (misma fórmula que la Tabla de daño:
// floor(factor × (base + calidad + rareza))). Decisiones del usuario (2026-12-11): solo armas por
// ahora; el daño base y los tipos de daño no cambian; el crítico sube con el material. Bonus, gema,
// peso y durabilidad se muestran iguales, marcados como sin confirmar.

import { QUALITIES, RARITIES } from './crafting';
import { UPGRADE_LINES, type UpgradeStep } from './upgrades';

export type MaterialTier = {
  name: string;
  /** Base del (+X) (Tabla de daño) */
  base: number;
  /** Probabilidad de crítico que da el material (parche 1.30) */
  crit: number;
  /** La base sale solo del patrón, sin tooltips */
  estimatedBase?: boolean;
};

// Bases: Tabla de daño. Hierro no tiene tooltips: sale del patrón (+8 por escalón, como en el parche).
export const METALS: MaterialTier[] = [
  { name: 'Hierro', base: 6, crit: 0, estimatedBase: true },
  { name: 'Acero', base: 14, crit: 10 },
  { name: 'Acero fino', base: 22, crit: 20 },
  { name: 'Aleación de acero', base: 30, crit: 30 },
  { name: 'Xymerald', base: 42, crit: 50 },
];
export const WOODS: MaterialTier[] = [
  { name: 'Madera fina', base: 7, crit: 0 },
  { name: 'Madera endurecida', base: 15, crit: 10 },
  { name: 'Madera endurecida fina', base: 23, crit: 20 },
  { name: 'Madera reforzada', base: 31, crit: 30 },
  { name: 'Lámina de Xymerald', base: 43, crit: 50 },
];

export type WeaponKind = {
  id: string;
  label: string;
  icon: string;
  /** Familias de material que puede tener */
  lines: ('metales' | 'maderas')[];
  /** Multiplicador del (+X): armas 1, arcos 0,8, báculos 0,5 */
  factor: number;
  /** El crítico confirmado con tooltips (solo arcos); en el resto es estimado */
  critConfirmed: boolean;
};

const I = '/icons/armas/';
export const WEAPON_KINDS: WeaponKind[] = [
  { id: 'espada', label: 'Espada', icon: `${I}espada.svg`, lines: ['metales'], factor: 1, critConfirmed: false },
  { id: 'hacha', label: 'Hacha', icon: `${I}hacha.svg`, lines: ['metales'], factor: 1, critConfirmed: false },
  { id: 'martillo', label: 'Martillo', icon: `${I}martillo.svg`, lines: ['metales'], factor: 1, critConfirmed: false },
  { id: 'maza', label: 'Maza', icon: `${I}maza.svg`, lines: ['metales'], factor: 1, critConfirmed: false },
  { id: 'lanza', label: 'Lanza', icon: `${I}lanza.svg`, lines: ['metales'], factor: 1, critConfirmed: false },
  { id: 'florin', label: 'Florin', icon: `${I}florin.svg`, lines: ['metales'], factor: 1, critConfirmed: false },
  { id: 'garrote', label: 'Garrote', icon: `${I}garrote.svg`, lines: ['maderas'], factor: 1, critConfirmed: false },
  { id: 'arco-corto', label: 'Arco Corto', icon: `${I}arco-corto.svg`, lines: ['maderas'], factor: 0.8, critConfirmed: true },
  { id: 'arco-largo', label: 'Arco Largo', icon: `${I}arco-largo.svg`, lines: ['maderas'], factor: 0.8, critConfirmed: true },
  { id: 'baculo', label: 'Báculo', icon: `${I}baculo.svg`, lines: ['maderas', 'metales'], factor: 0.5, critConfirmed: false },
];

export const lineMaterials = (line: 'metales' | 'maderas') => (line === 'metales' ? METALS : WOODS);

/** Materiales posibles para un tipo de arma (agrupados por familia) */
export function materialsFor(kind: WeaponKind) {
  return kind.lines.flatMap((line) => lineMaterials(line).map((m) => ({ line, m })));
}

const dmg = (factor: number, base: number, q: number, r: number) => Math.floor(factor * (base + q + r) + 1e-9);

export type SimResult = {
  /** (+X) actual: sale de la fórmula con material, calidad y rareza */
  current: number;
  next: MaterialTier;
  newBonus: number;
  critDelta: number;
  step?: UpgradeStep;
  /** Hasta el último material de la línea (Xymerald / Lámina de Xymerald) */
  max: { tier: MaterialTier; bonus: number; critDelta: number; steps: UpgradeStep[] };
};

export function simulate(kind: WeaponKind, line: 'metales' | 'maderas', material: string, quality: string, rarity: string): SimResult | undefined {
  const tiers = lineMaterials(line);
  const i = tiers.findIndex((m) => m.name === material);
  if (i < 0 || i === tiers.length - 1) return undefined;
  const cur = tiers[i], next = tiers[i + 1], last = tiers[tiers.length - 1];
  const r = RARITIES.find((x) => x.name === rarity)?.bonus ?? 0;
  const q = QUALITIES.find((x) => x.name === quality)?.bonus ?? 0;
  const crit = (to: MaterialTier) => Math.round(kind.factor * (to.crit - cur.crit) * 10) / 10;
  const lineSteps = UPGRADE_LINES.find((l) => l.id === line)?.steps ?? [];
  const stepFrom = (name: string) => lineSteps.find((s) => s.from === name);
  return {
    current: dmg(kind.factor, cur.base, q, r),
    next,
    newBonus: dmg(kind.factor, next.base, q, r),
    critDelta: crit(next),
    step: stepFrom(cur.name),
    max: {
      tier: last,
      bonus: dmg(kind.factor, last.base, q, r),
      critDelta: crit(last),
      steps: tiers.slice(i, -1).map((m) => stepFrom(m.name)).filter((s): s is UpgradeStep => !!s),
    },
  };
}
