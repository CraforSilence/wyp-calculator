import type { Subcategoria } from '@/types/weapon';

// Íconos por tipo de arma. Los SVG salen de scripts/build-icons.mjs (public/icons/armas/).
const SLUG: Record<Subcategoria, string> = {
  'Lanza': 'lanza',
  'Maza': 'maza',
  'Espada': 'espada',
  'Hacha': 'hacha',
  'Martillo': 'martillo',
  'Florin': 'florin',
  'Garrote': 'garrote',
  'Arco Corto': 'arco-corto',
  'Arco Largo': 'arco-largo',
  'Baculo': 'baculo',
};

/** Ruta del ícono de una subcategoría; el genérico de arma si no se conoce. */
export function weaponIconSrc(subcategoria: string): string {
  const slug = SLUG[subcategoria as Subcategoria];
  return slug ? `/icons/armas/${slug}.svg` : '/icons/arma.svg';
}

/** true si es una miniatura del juego (trae su propio marco, no lleva el nuestro). */
export function isGameIcon(src: string | undefined): src is string {
  return !!src && src.startsWith('/armas/');
}

/** Ícono del arma: la miniatura del juego si la tiene (`icon`), si no el de su tipo. */
export function WeaponIcon({ subcategoria, icon, className = 'inline-block w-[1.2em] h-[1.2em] align-[-0.25em] shrink-0' }: {
  subcategoria: string;
  icon?: string;
  className?: string;
}) {
  if (isGameIcon(icon)) return <img src={icon} alt="" className={`${className} rounded-sm`} loading="lazy" />;
  return <img src={weaponIconSrc(subcategoria)} alt="" className={className} />;
}

/** Borde del recuadro según la rareza (mismos tonos que las etiquetas de rareza). */
const RAREZA_BORDER: Record<string, string> = {
  'Legendaria': '#f59e0b',
  'Épica': '#a855f7',
  'Mágica': '#3b82f6',
  'Arcana': '#10b981',
  'Artesano': '#22d3ee',
};

/** Ícono del tipo de arma en un recuadro con el borde del color de su rareza. */
export function WeaponTile({ subcategoria, rareza, icon, className = 'w-9 h-9' }: {
  subcategoria: string;
  rareza: string;
  icon?: string;
  className?: string;
}) {
  if (isGameIcon(icon)) return <img src={icon} alt="" className={`shrink-0 object-contain ${className}`} loading="lazy" />;
  return (
    <span
      className={`shrink-0 inline-flex items-center justify-center rounded-md border-2 bg-zinc-800 p-1 ${className}`}
      style={{ borderColor: RAREZA_BORDER[rareza] ?? '#71717a' }}
      aria-hidden
    >
      <img src={weaponIconSrc(subcategoria)} alt="" className="w-full h-full object-contain" />
    </span>
  );
}
