import { setBonusesFor } from '@/lib/engine/armor';
import { signature, type SimSide, type SimSnapshot } from '@/lib/simCompare';
import type { ArmorSet, CatalogArmorSet } from '@/types/armor';
import type { CharacterProfile } from '@/types/character';
import type { Weapon } from '@/types/weapon';

/** Copia del arma enemiga de una simulación guardada, para cuando la del catálogo se editó o se borró. */
export const ENEMY_WEAPON_COPY_KEY = 'regnum-sim-enemy-weapon-copy';
const ENEMY_WEAPON_KEY = 'regnum-sim-enemy-weapon';
const PRESET_KEY = 'regnum-build-armor-preset';

/** Huella de un arma por sus datos, sin importar en qué lista esté. */
export const weaponSignature = (w: Weapon) => signature({ ...w, id: '', createdAt: '' });

/**
 * Los datos para volver a una simulación. El set propio y el arma enemiga se guardan por id: si desde
 * entonces se editaron o borraron, se usa lo que había al guardar y no lo que dice hoy el catálogo.
 */
export function restoreData(
  sim: SimSnapshot, side: SimSide, catalog: { weapons: Weapon[]; armorSets: CatalogArmorSet[] },
): { datos: Record<string, unknown>; faltaArma: boolean } {
  const datos = { ...sim.datos };
  let faltaArma = false;

  const set = catalog.armorSets.find((s) => s.id === datos[PRESET_KEY]);
  const armor = datos['regnum-armor'] as ArmorSet | undefined;
  const subclase = (datos['regnum-character'] as CharacterProfile | undefined)?.subclase;
  // Con el id puesto, el Build pisa los bonus de conjunto con los del catálogo
  if (!set || JSON.stringify(setBonusesFor(set, subclase)) !== JSON.stringify(armor?.bonusConjunto ?? [])) datos[PRESET_KEY] = '';

  if (side === 'defensiva') {
    const copy = datos[ENEMY_WEAPON_COPY_KEY] as Weapon | undefined;
    const current = catalog.weapons.find((w) => w.id === datos[ENEMY_WEAPON_KEY]);
    if (current && weaponSignature(current) === sim.partes.arma) {
      delete datos[ENEMY_WEAPON_COPY_KEY];
    } else if (copy) {
      const id = copy.id.startsWith('copia-') ? copy.id : `copia-${copy.id}`;
      datos[ENEMY_WEAPON_COPY_KEY] = { ...copy, id };
      datos[ENEMY_WEAPON_KEY] = id;
    } else {
      faltaArma = true;
    }
  }
  return { datos, faltaArma };
}
