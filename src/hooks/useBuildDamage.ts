'use client';

import { useCallback, useMemo } from 'react';
import type { AttackerMods } from '@/types/powers';
import { useCharacter } from '@/hooks/useCharacter';
import { useJewelry } from '@/hooks/useJewelry';
import { useBuildWeapon } from '@/hooks/useBuildWeapon';
import { calcWeaponDamage, calcDualDamage, canUseWeapon } from '@/lib/engine/damage';
import { useArmor } from '@/hooks/useArmor';
import { armorAttributes, withArmorAttributes } from '@/lib/character';

/** Dano del arma del Build con la joyeria aplicada (y duales o flechas si corresponde). */
export function useBuildDamage() {
  const { character: baseCharacter } = useCharacter();
  const { jewelry } = useJewelry();
  const { armorSet } = useArmor();
  // Los atributos cargados son sin equipo: se suma lo de la armadura (arma y joyería las suma el cálculo)
  const character = useMemo(() => withArmorAttributes(baseCharacter, armorSet), [baseCharacter, armorSet]);
  const armorAttrs = useMemo(() => armorAttributes(armorSet), [armorSet]);
  const { weapon, hasWeapon, weaponMode, secondaryWeapon, hasSecondaryWeapon, arrows, hasArrows } = useBuildWeapon();

  const isArquero = character.clase === 'Arquero';
  const isDualMode = character.subclase === 'Bárbaro' && weaponMode === 'duales';

  const calc = useMemo(() => {
    if (!hasWeapon) return null;
    const arrowsToUse = isArquero && hasArrows ? arrows : null;
    return calcWeaponDamage(weapon, character, jewelry, arrowsToUse);
  }, [weapon, character, jewelry, hasWeapon, isArquero, hasArrows, arrows]);

  const dualCalc = useMemo(() => {
    if (!isDualMode || !hasWeapon || !hasSecondaryWeapon) return null;
    return calcDualDamage(weapon, secondaryWeapon, character, jewelry);
  }, [isDualMode, weapon, secondaryWeapon, character, jewelry, hasWeapon, hasSecondaryWeapon]);

  const secondaryCalc = useMemo(() => {
    if (!isDualMode || !hasSecondaryWeapon) return null;
    return calcWeaponDamage(secondaryWeapon, character, jewelry);
  }, [isDualMode, secondaryWeapon, character, jewelry, hasSecondaryWeapon]);

  // Al cambiar de subclase queda cargada el arma anterior, que puede no servirle
  const weaponFits = canUseWeapon(weapon, character.subclase) && (!isDualMode || !hasSecondaryWeapon || canUseWeapon(secondaryWeapon, character.subclase));

  // Lo que se muestra como resultado principal: duales combinados o el arma sola
  const mainCalc = isDualMode && dualCalc ? dualCalc : calc;

  /** El mismo cálculo que mainCalc, con poderes (Simulación > Escenario) */
  const calcWith = useCallback((mods: AttackerMods | null) => {
    if (!hasWeapon) return null;
    if (isDualMode && hasSecondaryWeapon) return calcDualDamage(weapon, secondaryWeapon, character, jewelry, mods);
    return calcWeaponDamage(weapon, character, jewelry, isArquero && hasArrows ? arrows : null, mods);
  }, [hasWeapon, isDualMode, hasSecondaryWeapon, weapon, secondaryWeapon, character, jewelry, isArquero, hasArrows, arrows]);

  return {
    weapon, secondaryWeapon, hasWeapon, hasSecondaryWeapon, weaponFits, arrows, hasArrows, jewelry, character, armorAttrs,
    isArquero, isDualMode, calc, dualCalc, secondaryCalc, mainCalc, calcWith,
  };
}
