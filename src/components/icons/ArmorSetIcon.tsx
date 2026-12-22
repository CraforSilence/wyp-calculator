import type { CatalogArmorSet } from '@/types/armor';
import { armorSetIcon } from '@/lib/armorIcons';
import { armorFamilyDef, familiaOfSetId, type ArmorFamilia } from '@/data/armor-families';

/** Familia de un set para el ícono y los grupos del Build: la del registro, o propio / otro. */
export type ArmorFamily = ArmorFamilia | 'propio' | 'otro';

const BORDER_PROPIO = '#fde68a'; // amarillo claro
const BORDER_OTRO = '#71717a';   // gris

/** Los precargados se reconocen por el id (sin la subclase que se agrega al separarlos: "dragon-mago|Brujo"). */
export function armorFamily(set: Pick<CatalogArmorSet, 'id' | 'isDefault'>): ArmorFamily {
  if (!set.isDefault) return 'propio';
  return familiaOfSetId(set.id) ?? 'otro';
}

/** Pechera para guerreros y arqueros, túnica para magos, con el borde del color de la familia del set. */
export function ArmorSetIcon({ set, className = 'w-9 h-9' }: {
  set: Pick<CatalogArmorSet, 'id' | 'isDefault' | 'clase'>;
  className?: string;
}) {
  const family = armorFamily(set);
  const def = family === 'propio' || family === 'otro' ? undefined : armorFamilyDef(family);
  const gameIcon = armorSetIcon(set.id);
  return (
    <span
      className={`shrink-0 inline-flex items-center justify-center overflow-hidden rounded-md border-2 bg-zinc-800 ${gameIcon ? 'p-0' : 'p-1'} ${className}`}
      style={{
        borderColor: def ? def.border : family === 'propio' ? BORDER_PROPIO : BORDER_OTRO,
        boxShadow: def?.ring ? `0 0 0 1px ${def.ring}` : undefined,
      }}
      aria-hidden
    >
      <img src={gameIcon ?? (set.clase === 'Mago' ? '/icons/tunica.svg' : '/icons/pechera.svg')} alt="" className={`w-full h-full ${gameIcon ? 'object-cover' : 'object-contain'}`} />
    </span>
  );
}
