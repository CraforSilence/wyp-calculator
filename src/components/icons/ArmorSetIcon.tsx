import type { CatalogArmorSet } from '@/types/armor';

/** Familia de un set: define el color del borde del ícono. */
export type ArmorFamily = 'propio' | 'champion' | 'magnanita' | 'dragon' | 'mercenario' | 'otro';

const FAMILY_BORDER: Record<ArmorFamily, string> = {
  propio: '#fde68a',     // amarillo claro
  champion: '#f97316',   // naranja
  magnanita: '#22d3ee',  // turquesa
  dragon: '#86efac',     // verde claro
  mercenario: '#000000', // negro (lleva un aro gris afuera para que se vea sobre fondo oscuro)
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
  return 'otro';
}

/** Pechera para guerreros y arqueros, túnica para magos, con el borde del color de la familia del set. */
export function ArmorSetIcon({ set, className = 'w-9 h-9' }: {
  set: Pick<CatalogArmorSet, 'id' | 'isDefault' | 'clase'>;
  className?: string;
}) {
  const family = armorFamily(set);
  return (
    <span
      className={`shrink-0 inline-flex items-center justify-center rounded-md border-2 bg-zinc-800 p-1 ${className}`}
      style={{
        borderColor: FAMILY_BORDER[family],
        boxShadow: family === 'mercenario' ? '0 0 0 1px #71717a' : undefined,
      }}
      aria-hidden
    >
      <img src={set.clase === 'Mago' ? '/icons/tunica.svg' : '/icons/pechera.svg'} alt="" className="w-full h-full object-contain" />
    </span>
  );
}
