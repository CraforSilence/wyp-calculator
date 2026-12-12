import type { MuescaType, Weapon } from '@/types/weapon';

export type MuescaSlot = { tipo: MuescaType; valor: number };

/**
 * Muescas del arma una por slot, para mostrarlas y editarlas por separado (dos gemas de Fuego
 * son dos filas). Armas viejas sin la lista: se arma desde el total por tipo.
 */
export function muescaSlots(w: Pick<Weapon, 'muescas' | 'muescasLista'>): MuescaSlot[] {
  const fromTotals = (Object.entries(w.muescas ?? {}) as [MuescaType, number][])
    .filter(([, v]) => v)
    .map(([tipo, valor]) => ({ tipo, valor }));
  const list = (w.muescasLista ?? []).filter((m) => m.tipo && m.valor);
  if (list.length === 0) return fromTotals;
  // La lista solo se usa si coincide con el total por tipo (que es lo que calcula el daño);
  // si quedó desfasada (código viejo, edición externa), manda el total
  const sums = sumMuescas(list);
  const same = fromTotals.length === Object.keys(sums).length && fromTotals.every((m) => sums[m.tipo] === m.valor);
  return same ? list : fromTotals;
}

/** Total por tipo, que es lo que usa el cálculo de daño. */
export function sumMuescas(slots: { tipo: MuescaType | ''; valor: number }[]): Partial<Record<MuescaType, number>> {
  const out: Partial<Record<MuescaType, number>> = {};
  for (const s of slots) if (s.tipo && s.valor) out[s.tipo] = (out[s.tipo] || 0) + s.valor;
  return out;
}

/** Lista limpia para guardar (sin slots vacíos). */
export const cleanMuescas = (slots: { tipo: MuescaType | ''; valor: number }[]): MuescaSlot[] =>
  slots.filter((s): s is MuescaSlot => !!s.tipo && !!s.valor);
