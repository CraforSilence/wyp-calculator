import { DEFAULT_ARMOR_SETS } from '@/data/default-armor';
import { filterArmorForSubclase, isEmptyArmorPiece, setBonusesFor } from '@/lib/engine/armor';
import { claseDe } from '@/lib/engine/constants';
import type { ArmorSet } from '@/types/armor';
import type { Subclase } from '@/types/character';

type BaseSet = (typeof DEFAULT_ARMOR_SETS)[number];

/** Los sets base que puede llevar una subclase: los suyos y los de toda su clase. */
export const baseSetsFor = (subclase: Subclase): BaseSet[] =>
  DEFAULT_ARMOR_SETS.filter((s) => s.clase === claseDe(subclase) && (!s.subclase || s.subclase === subclase));

/** El set base que trae esta armadura: mismas piezas (PBA y BCMT) y mismos bonus de conjunto. */
export function findArmorPreset(armor: Pick<ArmorSet, 'pieces' | 'bonusConjunto'>, subclase: Subclase): BaseSet | undefined {
  return baseSetsFor(subclase).find((s) => {
    const pieces = Object.entries(filterArmorForSubclase(s, subclase).pieces).filter(([, p]) => !isEmptyArmorPiece(p));
    return pieces.every(([slot, p]) => {
      const own = armor.pieces?.[slot as keyof typeof armor.pieces];
      return own?.pba === p?.pba && own?.bcmt === p?.bcmt;
    }) && JSON.stringify(setBonusesFor(s, subclase)) === JSON.stringify(armor.bonusConjunto ?? []);
  });
}
