import type { ArmorBonus, ArmorBonusType, ArmorPiece, ArmorSet, ProtectionResult } from '@/types/armor';
import type { DamageTypeName } from '@/types/weapon';
import type { Subclase } from '@/types/character';
import { ITEM_DISTRIBUTION, PROTECTION_FACTORS, ALL_DAMAGE_TYPES, ARMOR_SLOTS_POR_SUBCLASE } from './constants';

/** Quita las piezas que la subclase no puede usar (ej. escudo en Bárbaro), incluso si quedaron guardadas */
export function filterArmorForSubclase<T extends Pick<ArmorSet, 'pieces'>>(armorSet: T, subclase: Subclase): T {
  const allowed = ARMOR_SLOTS_POR_SUBCLASE[subclase];
  if (!allowed) return armorSet;
  const pieces = Object.fromEntries(
    Object.entries(armorSet.pieces).filter(([slot]) => (allowed as string[]).includes(slot)),
  ) as T['pieces'];
  return { ...armorSet, pieces };
}

/**
 * Pieza sin cargar: sin PBA ni BCMT, sin bonus ni mejoras. Las deja el formulario cuando la clase
 * tiene un slot que el set no trae (ej. el escudo en Dragon); para el calculo es como si no estuviera.
 */
export function isEmptyArmorPiece(piece: ArmorPiece | undefined): boolean {
  return !piece || (!piece.pba && !piece.bcmt && !piece.bonuses?.length && !piece.upgrades?.length);
}

/** Bonus "Resistir" que corresponde a cada mejora de armadura (Resistir +1% / +2% de un tipo). */
export const UPGRADE_BONUS_TYPE: Record<DamageTypeName, ArmorBonusType> = {
  cortante: 'resistirCortante',
  punzante: 'resistirPunzante',
  aplastante: 'resistirAplastante',
  fuego: 'resistirFuego',
  hielo: 'resistirHielo',
  electrico: 'resistirElectricidad',
};

/** Bonus de conjunto de un set del catalogo para una subclase (algunos sets cambian segun la subclase). */
export function setBonusesFor(
  set: { bonusConjunto?: ArmorBonus[]; bonusConjuntoPorSubclase?: Partial<Record<string, ArmorBonus[]>> },
  subclase?: string,
): ArmorBonus[] {
  return (subclase && set.bonusConjuntoPorSubclase?.[subclase]) || set.bonusConjunto || [];
}

/** Todos los bonus que aporta la armadura: los de cada pieza y los del conjunto. */
export function allArmorBonuses(armorSet: Pick<ArmorSet, 'pieces' | 'bonusConjunto'>): ArmorBonus[] {
  const pieceBonuses = Object.values(armorSet.pieces).flatMap((p) => p?.bonuses || []);
  return [...pieceBonuses, ...(armorSet.bonusConjunto || [])];
}

/** Armadura % total: la de modificadores (habilidades/buffs) mas el bonus "Armadura %" de piezas y conjunto. */
export function effectiveArmorPct(armorSet: ArmorSet): number {
  return armorSet.bonusArmaduraPct + allArmorBonuses(armorSet)
    .filter((b) => b.type === 'armaduraPct')
    .reduce((sum, b) => sum + b.value, 0);
}

/**
 * Calculates protection for a single armor piece per damage type.
 * Formula: protection[type] = (ceil(PBA * distribution * PF) + BCMT) * (1 + bonusProt%/100) * (1 + bonusArmadura%/100) * armorClass
 */
export function calcPieceProtection(
  piece: ArmorPiece,
  armorClass: number,
  bonusArmaduraPct: number = 0
): Record<string, number> {
  const distribution = ITEM_DISTRIBUTION[piece.slot] ?? 0;
  const result: Record<string, number> = {};

  for (const dmgType of ALL_DAMAGE_TYPES) {
    const quality = piece.protectionFactors[dmgType];
    if (!quality) {
      result[dmgType] = 0;
      continue;
    }

    const pf = PROTECTION_FACTORS[quality];

    // Step 1a: Base protection
    let protection = Math.ceil(piece.pba * distribution * pf) + piece.bcmt;

    // Step 1c: Per-type protection % bonus
    const typePctBonus = piece.bonusProteccionPct[dmgType] ?? 0;
    if (typePctBonus > 0) {
      protection += protection * typePctBonus / 100;
    }

    // Step 1d: Overall armor % bonus (global, from buffs/skills). Los debuffs de protección la bajan,
    // sin pasar de 0.
    if (bonusArmaduraPct !== 0) {
      protection *= Math.max(0, 1 + bonusArmaduraPct / 100);
    }

    // Step 1e: Multiply by armor class
    protection *= armorClass;

    result[dmgType] = protection;
  }

  return result;
}

/**
 * Calculates total protection across all armor pieces.
 */
export function calcTotalProtection(
  armorSet: ArmorSet,
  armorClass: number
): ProtectionResult {
  const perPiece: Record<string, Record<string, number>> = {};
  const perType: Record<string, number> = {};
  const armorPct = effectiveArmorPct(armorSet);

  // Initialize all types to 0
  for (const t of ALL_DAMAGE_TYPES) {
    perType[t] = 0;
  }

  for (const [slot, piece] of Object.entries(armorSet.pieces)) {
    if (!piece) continue;
    const pieceProtection = calcPieceProtection(piece, armorClass, armorPct);
    perPiece[slot] = pieceProtection;

    for (const [type, value] of Object.entries(pieceProtection)) {
      perType[type] = (perType[type] || 0) + value;
    }
  }

  return { perType, perPiece };
}

/**
 * Calculates the average Protection Factor per damage type across all equipped pieces.
 * Used for special damage reduction (gem/muesca damage only reduced by PF).
 */
export function calcAverageProtectionFactors(
  armorSet: ArmorSet
): Record<string, number> {
  const pfSums: Record<string, number> = {};
  const pfCounts: Record<string, number> = {};

  for (const piece of Object.values(armorSet.pieces)) {
    if (!piece) continue;
    for (const dmgType of ALL_DAMAGE_TYPES) {
      const quality = piece.protectionFactors[dmgType];
      if (!quality) continue;
      const pf = PROTECTION_FACTORS[quality];
      pfSums[dmgType] = (pfSums[dmgType] || 0) + pf;
      pfCounts[dmgType] = (pfCounts[dmgType] || 0) + 1;
    }
  }

  const result: Record<string, number> = {};
  for (const dmgType of ALL_DAMAGE_TYPES) {
    result[dmgType] = pfCounts[dmgType] > 0 ? pfSums[dmgType] / pfCounts[dmgType] : 0;
  }
  return result;
}
