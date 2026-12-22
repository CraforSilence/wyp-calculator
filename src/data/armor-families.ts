// Familias de los sets de armadura precargados. Para sumar una familia alcanza con una entrada acá:
// de este registro salen el tipo ArmorFamilia, las mejoras por pieza, el color del borde del ícono,
// los íconos del juego, los grupos del precargador del Build (en este orden) y el "Tipo de set" del formulario.

import type { ArmorSlot } from '@/types/armor';
import { SUPERBOSSES } from './superbosses';

/** Mejoras de armadura (Resistir +1% / +2%) por pieza. Los magos tienen menos piezas y cada una lleva más. */
export type FamilyUpgrades = { mago: number; resto: number; magoPorSlot?: Partial<Record<ArmorSlot, number>> };

export type ArmorFamilyDef = {
  /** Nombre en el selector "Tipo de set" del formulario */
  label: string;
  /** Grupo en el precargador del Build */
  group: string;
  /** Los ids de sus sets precargados empiezan así */
  idPrefix: string;
  /** Color del borde del ícono del set */
  border: string;
  /** Aro de afuera, para un borde que no se ve sobre fondo oscuro */
  ring?: string;
  upgrades: FamilyUpgrades;
  /**
   * Íconos del juego en public/armaduras/<familia>-<slug>-<pieza>.webp: uno por subclase o uno por clase
   * (las dos subclases usan las mismas piezas). Sin esto, la familia usa los íconos genéricos.
   */
  icons?: 'bySubclass' | 'byClass';
};

// Superjefes (capturas 2026-12-22): túnica 5, sombrero y guantes 2, y el brazalete lleva 1
const SUPERBOSS_UPGRADES: FamilyUpgrades = { mago: 5, resto: 2, magoPorSlot: { casco: 2, guanteletes: 2, brazalete: 1 } };

const superboss = (id: keyof typeof SUPERBOSSES, border: string): ArmorFamilyDef => {
  const { name } = SUPERBOSSES[id];
  return { label: name, group: name, idPrefix: `${id}-`, border, upgrades: SUPERBOSS_UPGRADES, icons: 'byClass' };
};

export const ARMOR_FAMILIES = {
  champion: {
    label: 'Champion', group: 'Champion', idPrefix: 'champion-', border: '#f97316', // naranja
    upgrades: { mago: 5, resto: 3 }, icons: 'bySubclass',
  },
  // El id "magnantias-" tiene un error de tipeo histórico: no se cambia porque los sets editados se guardan por id
  magnanitas: {
    label: 'Magnanitas', group: 'Magnanita', idPrefix: 'magnantias-', border: '#22d3ee', // turquesa
    upgrades: { mago: 7, resto: 4 }, icons: 'bySubclass',
  },
  dragon: {
    label: 'Dragon', group: 'Dragón', idPrefix: 'dragon-', border: '#86efac', // verde claro
    upgrades: { mago: 4, resto: 2 },
  },
  // Mercenario (capturas 2026-12-11): la túnica lleva 4 y el sombrero y los guantes 3
  mercenario: {
    label: 'Mercenario', group: 'Mercenario', idPrefix: 'mercenario-', border: '#000000', ring: '#71717a', // negro con aro gris
    upgrades: { mago: 4, resto: 2, magoPorSlot: { casco: 3, guanteletes: 3 } },
  },
  thorkul: superboss('thorkul', '#93c5fd'), // celeste (hielo)
  daen: superboss('daen', '#f87171'), // rojo (fuego)
  evendim: superboss('evendim', '#facc15'), // amarillo (eléctrico)
} satisfies Record<string, ArmorFamilyDef>;

export type ArmorFamilia = keyof typeof ARMOR_FAMILIES;

/** Familias en el orden del precargador del Build. */
export const ARMOR_FAMILY_IDS = Object.keys(ARMOR_FAMILIES) as ArmorFamilia[];

export function armorFamilyDef(familia: ArmorFamilia): ArmorFamilyDef {
  return ARMOR_FAMILIES[familia];
}

/** Familia de un set precargado por su id (con o sin la subclase que se agrega al separarlo: "dragon-mago|Brujo"). */
export function familiaOfSetId(setId: string): ArmorFamilia | undefined {
  const id = setId.split('|')[0];
  return ARMOR_FAMILY_IDS.find((f) => id.startsWith(ARMOR_FAMILIES[f].idPrefix));
}
