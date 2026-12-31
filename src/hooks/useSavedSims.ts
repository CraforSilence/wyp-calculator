'use client';

import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { MAX_SAVED, assignSlots, freeSlot, uniqueName, type SavedSim, type SimSide, type SimSnapshot } from '@/lib/simCompare';

/** Simulaciones guardadas para comparar. Cada pregunta (ofensiva o defensiva) tiene las suyas y su referencia. */
export function useSavedSims(side: SimSide) {
  const [all, setAll] = useLocalStorage<SavedSim[]>('regnum-sim-guardadas', []);
  const [refs, setRefs] = useLocalStorage<Partial<Record<SimSide, string>>>('regnum-sim-referencia', {});

  // Por letra: si se borra la A y la próxima ocupa su lugar, vuelve a ir primera
  const saved = useMemo(() => {
    const mine = all.filter((s) => s.lado === side);
    const slots = assignSlots(mine);
    return mine.map((s, i) => ({ ...s, lugar: slots[i] })).sort((a, b) => a.lugar - b.lugar);
  }, [all, side]);
  // Sin elegir ninguna (o si se borró la elegida), la referencia es la primera que se guardó
  const reference = saved.find((s) => s.id === refs[side]) ?? saved[0];
  const full = saved.length >= MAX_SAVED;

  const save = useCallback((snapshot: SimSnapshot, name: string) => {
    setAll((prev) => {
      const mine = prev.filter((s) => s.lado === side);
      if (mine.length >= MAX_SAVED || mine.some((s) => s.id === snapshot.id)) return prev;
      // Se fijan también los lugares de las que se guardaron sin él
      const slots = assignSlots(mine);
      const fixed = prev.map((s) => (s.lado === side ? { ...s, lugar: slots[mine.indexOf(s)] } : s));
      const lugar = freeSlot(slots);
      return [...fixed, { ...snapshot, lado: side, lugar, nombre: uniqueName(name, mine.map((s) => s.nombre)) }];
    });
  }, [setAll, side]);
  const rename = useCallback((id: string, nombre: string) => {
    setAll((prev) => prev.map((s) => (s.id === id ? { ...s, nombre } : s)));
  }, [setAll]);
  const remove = useCallback((id: string) => setAll((prev) => prev.filter((s) => s.id !== id)), [setAll]);
  /** Vuelve a poner una recién borrada, con su letra. */
  const undoRemove = useCallback((sim: SavedSim) => {
    setAll((prev) => (prev.some((s) => s.id === sim.id) ? prev : [...prev, sim]));
  }, [setAll]);
  const setReference = useCallback((id: string) => setRefs((prev) => ({ ...prev, [side]: id })), [setRefs, side]);

  return { saved, reference, full, save, rename, remove, undoRemove, setReference };
}
