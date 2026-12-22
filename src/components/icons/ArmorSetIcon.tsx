import type { CatalogArmorSet } from '@/types/armor';
import { armorSetIcon } from '@/lib/armorIcons';

/** Familia de un set: define el color del borde del ícono. */
export type ArmorFamily = 'propio' | 'champion' | 'magnanita' | 'dragon' | 'mercenario' | 'thorkul' | 'daen' | 'evendim' | 'otro';

const FAMILY_BORDER: Record<ArmorFamily, string> = {
  propio: '#fde68a',     // amarillo claro
  champion: '#f97316',   // naranja
  magnanita: '#22d3ee',  // turquesa
  dragon: '#86efac',     // verde claro
  mercenario: '#000000', // negro (lleva un aro gris afuera para que se vea sobre fondo oscuro)
  thorkul: '#93c5fd',    // celeste (hielo)
  daen: '#f87171',       // rojo (fuego)
  evendim: '#facc15',    // amarillo (eléctrico)
  otro: '#71717a',       // gris
};

/** Los precargados se reconocen por el id (sin la subclase que se agrega al separarlos: "dragon-mago|Brujo"). */
export function armorFamily(set: Pick<CatalogArmorSet, 'id' | 'isDefault'>): ArmorFamily {
  if (!set.isDefault) return 'propio';
  const id = set.id.split('|')[0];
  if (id.startsWith('champion-')) return 'champion';
  if (id.startsWith('magnantias-')) return 'magnanita';
  if (id.startsWith('dragon-')) return 'dragon';
  if (id.startsWith('mercenario-')) return 'mercenario';
  if (id.startsWith('thorkul-')) return 'thorkul';
  if (id.startsWith('daen-')) return 'daen';
  if (id.startsWith('evendim-')) return 'evendim';
  return 'otro';
}

/** Pechera para guerreros y arqueros, túnica para magos, con el borde del color de la familia del set. */
export function ArmorSetIcon({ set, className = 'w-9 h-9' }: {
  set: Pick<CatalogArmorSet, 'id' | 'isDefault' | 'clase'>;
  className?: string;
}) {
  const family = armorFamily(set);
  const gameIcon = armorSetIcon(set.id);
  return (
    <span
      className={`shrink-0 inline-flex items-center justify-center overflow-hidden rounded-md border-2 bg-zinc-800 ${gameIcon ? 'p-0' : 'p-1'} ${className}`}
      style={{
        borderColor: FAMILY_BORDER[family],
        boxShadow: family === 'mercenario' ? '0 0 0 1px #71717a' : undefined,
      }}
      aria-hidden
    >
      <img src={gameIcon ?? (set.clase === 'Mago' ? '/icons/tunica.svg' : '/icons/pechera.svg')} alt="" className={`w-full h-full ${gameIcon ? 'object-cover' : 'object-contain'}`} />
    </span>
  );
}
