import type { ArmorSlot } from '@/types/armor';

/**
 * Miniaturas del juego de las piezas de los sets precargados (capturas del 2026-12-19).
 * Archivos en public/armaduras/<familia>-<subclase>-<pieza>.webp (Magnanitas y Champion, un ícono por subclase)
 * o <familia>-<clase>-<pieza>.webp (superjefes, 2026-12-22: las dos subclases de una clase usan las mismas piezas).
 */
const FAMILIES: Record<string, { idPrefix: string; file: string; byClass?: boolean }> = {
  magnanitas: { idPrefix: 'magnantias-', file: 'magnanitas' },
  champion: { idPrefix: 'champion-', file: 'champion' },
  thorkul: { idPrefix: 'thorkul-', file: 'thorkul', byClass: true },
  daen: { idPrefix: 'daen-', file: 'daen', byClass: true },
  evendim: { idPrefix: 'evendim-', file: 'evendim', byClass: true },
};
const CLASS_OF: Record<string, string> = {
  caballero: 'guerrero', barbaro: 'guerrero', tirador: 'arquero', cazador: 'arquero', brujo: 'mago', conjurador: 'mago',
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
  return `/armaduras/${fam.file}-${fam.byClass ? CLASS_OF[slug] : slug}-${slot}.webp${VERSION}`;
}

/** Ícono de una pieza por familia del set ('magnanitas', 'champion', 'thorkul'...) y subclase ("Bárbaro", "Caballero"...). */
export function armorIconByFamilia(familia: string | undefined, subclase: string | undefined, slot: ArmorSlot): string | undefined {
  return iconFor(familia, subclase ? SUB_SLUG[subclase] : undefined, slot);
}

/** Ícono de una pieza de Magnanitas por subclase. */
export function magnaniteIconBySubclase(subclase: string | undefined, slot: ArmorSlot): string | undefined {
  return armorIconByFamilia('magnanitas', subclase, slot);
}

/** Ícono de una pieza según el id del set precargado ("magnantias-caballero", "daen-brujo", con o sin "|Subclase"). */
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
