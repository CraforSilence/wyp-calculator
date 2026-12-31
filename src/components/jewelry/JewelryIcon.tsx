import type { JewelryItem } from '@/types/jewelry';

/** Miniatura de una joya. Las del juego ya traen su marco; el ícono genérico va en el nuestro. */
export function JewelryIcon({ item, size = 'sm' }: { item: JewelryItem; size?: 'sm' | 'lg' }) {
  const box = size === 'lg' ? 'h-14 w-14' : 'h-9 w-9';
  return item.icon?.startsWith('/joyeria/') ? (
    <img src={item.icon} alt="" className={`${box} shrink-0 object-contain`} loading="lazy" />
  ) : (
    <span className={`inline-flex ${box} shrink-0 items-center justify-center rounded-md border border-zinc-700 bg-zinc-800`}>
      <img src={`/icons/${item.slot}.svg`} alt="" className={`${size === 'lg' ? 'h-10 w-10' : 'h-6 w-6'} object-contain`} loading="lazy" />
    </span>
  );
}
