import type { ArmorSlot } from '@/types/armor';

/**
 * Miniaturas del juego de las piezas de los sets precargados (capturas del 2026-12-19).
 * Archivos en public/armaduras/<familia>-<subclase>-<pieza>.webp. Por ahora: Magnanitas y Champion,
 * que traen las mismas piezas por subclase.
 */
const FAMILIES: Record<string, { idPrefix: string; file: string }> = {
  magnanitas: { idPrefix: 'magnantias-', file: 'magnanitas' },
  champion: { idPrefix: 'champion-', file: 'champion' },
};
const SUB_SLUG: Record<string, string> = {
  Caballero: 'caballero', 'Bárbaro': 'barbaro', Tirador: 'tirador', Cazador: 'cazador', Brujo: 'brujo', Conjurador: 'conjurador',
};
const SLOTS: Record<string, ArmorSlot[]> = {
  caballero: ['pechera', 'casco', 'guanteletes', 'hombreras', 'perneras', 'escudo'],
  barbaro: ['pechera', 'casco', 'guanteletes', 'hombreras', 'perneras'],
  tirador: ['pechera', 'casco', 'guanteletes', 'hombreras', 'perneras'],
  cazador: ['pechera', 'casco', 'guanteletes', 'hombreras', 'perneras'],
  brujo: ['tunica', 'casco', 'guanteletes', 'brazalete'],
  conjurador: ['tunica', 'casco', 'guanteletes', 'brazalete'],
};
const VERSION = '?v=1';

function iconFor(familia: string | undefined, slug: string | undefined, slot: ArmorSlot): string | undefined {
  const fam = familia ? FAMILIES[familia] : undefined;
  if (!fam || !slug || !SLOTS[slug]?.includes(slot)) return undefined;
  return `/armaduras/${fam.file}-${slug}-${slot}.webp${VERSION}`;
}

/** Ícono de una pieza por familia del set ('magnanitas', 'champion') y subclase ("Bárbaro", "Caballero"...). */
export function armorIconByFamilia(familia: string | undefined, subclase: string | undefined, slot: ArmorSlot): string | undefined {
  return iconFor(familia, subclase ? SUB_SLUG[subclase] : undefined, slot);
}

/** Ícono de una pieza de Magnanitas por subclase. */
export function magnaniteIconBySubclase(subclase: string | undefined, slot: ArmorSlot): string | undefined {
  return armorIconByFamilia('magnanitas', subclase, slot);
}

/** Ícono de una pieza según el id del set precargado ("magnantias-caballero", "champion-brujo", con o sin "|Subclase"). */
export function armorPieceIcon(setId: string | undefined, slot: ArmorSlot): string | undefined {
  const id = setId?.split('|')[0];
  if (!id) return undefined;
  for (const [familia, { idPrefix }] of Object.entries(FAMILIES)) {
    if (id.startsWith(idPrefix)) return iconFor(familia, id.slice(idPrefix.length), slot);
  }
  return undefined;
}

/** Ícono que representa al set entero: la pechera, o la túnica en los magos. */
export function armorSetIcon(setId: string | undefined): string | undefined {
  return armorPieceIcon(setId, 'pechera') ?? armorPieceIcon(setId, 'tunica');
}
