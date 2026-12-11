import { itemIcon } from '@/data/item-icons';

/** Ícono original del ítem (del juego), al tamaño del texto. Nada si no lo tenemos. */
export function ItemIcon({ name, className = 'h-[1.35em] w-[1.35em]' }: { name: string; className?: string }) {
  const src = itemIcon(name);
  if (!src) return null;
  return <img src={src} alt="" className={`inline-block shrink-0 rounded-sm align-[-0.3em] ${className}`} loading="lazy" />;
}
