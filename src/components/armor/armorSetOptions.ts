import { armorFamily, type ArmorFamily } from '@/components/icons/ArmorSetIcon';
import { ARMOR_FAMILIES, ARMOR_FAMILY_IDS } from '@/data/armor-families';

/** Grupo de cada familia de sets base en el precargador. */
const FAMILY_GROUP: Record<ArmorFamily, string> = {
  propio: 'Mis sets',
  ...Object.fromEntries(ARMOR_FAMILY_IDS.map((f) => [f, ARMOR_FAMILIES[f].group])),
  otro: 'Otros sets base',
} as Record<ArmorFamily, string>;
const FAMILY_ORDER: ArmorFamily[] = ['propio', ...ARMOR_FAMILY_IDS, 'otro'];

/** Opciones de un IconSelect de sets, agrupadas por familia y en el orden de siempre. */
export function armorSetOptions(sets: { id: string; nombre: string; isDefault: boolean }[]) {
  return sets
    .map((o, i) => ({ o, i }))
    .sort((x, y) => FAMILY_ORDER.indexOf(armorFamily(x.o)) - FAMILY_ORDER.indexOf(armorFamily(y.o)) || x.i - y.i)
    .map(({ o }) => ({ value: o.id, label: o.nombre, group: FAMILY_GROUP[armorFamily(o)] }));
}
