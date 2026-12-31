'use client';

import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { DEFAULT_WEAPONS } from '@/data/default-weapons';
import { generateId, insertAt } from '@/lib/utils';
import type { Weapon } from '@/types/weapon';

/** Armas personalizadas creadas por el usuario */
const TEMP_KEY = 'regnum-weapons-custom';
/** IDs de armas precargadas ocultas por el usuario */
const HIDDEN_KEY = 'regnum-weapons-hidden';
/** Modificaciones sobre armas precargadas */
const OVERRIDES_KEY = 'regnum-weapons-overrides';

export function useWeapons() {
  const [tempWeapons, setTempWeapons] = useLocalStorage<Weapon[]>(TEMP_KEY, []);
  const [hiddenIds, setHiddenIds] = useLocalStorage<string[]>(HIDDEN_KEY, []);
  const [overrides, setOverrides] = useLocalStorage<Record<string, Partial<Weapon>>>(OVERRIDES_KEY, {});

  // Merge: precargadas visibles (con overrides) + temporales
  const weapons = useMemo(() => {
    const defaults = DEFAULT_WEAPONS
      .filter((w) => !hiddenIds.includes(w.id))
      .map((w) => (overrides[w.id] ? { ...w, ...overrides[w.id] } : w));
    return [...defaults, ...tempWeapons];
  }, [hiddenIds, overrides, tempWeapons]);

  // All weapons including hidden (for selectors that need the full list)
  const allWeapons = useMemo(() => {
    const defaults = DEFAULT_WEAPONS.map((w) =>
      overrides[w.id] ? { ...w, ...overrides[w.id] } : w
    );
    return [...defaults, ...tempWeapons];
  }, [overrides, tempWeapons]);

  const MAX_CUSTOM = 50;

  /** Devuelve el id de la nueva arma, o null si ya se llego al maximo de personalizadas. */
  const addWeapon = useCallback((weapon: Omit<Weapon, 'id' | 'createdAt'>): string | null => {
    const id = generateId();
    let added = false;
    setTempWeapons((prev) => {
      if (prev.length >= MAX_CUSTOM) return prev;
      added = true;
      return [
        ...prev,
        { ...weapon, id, isDefault: false, createdAt: new Date().toISOString() } as Weapon,
      ];
    });
    return added ? id : null;
  }, [setTempWeapons]);

  const updateWeapon = useCallback((id: string, updates: Partial<Weapon>) => {
    // If it's a default weapon, store as override
    const isDefault = DEFAULT_WEAPONS.some((w) => w.id === id);
    if (isDefault) {
      setOverrides((prev) => ({
        ...prev,
        [id]: { ...(prev[id] || {}), ...updates },
      }));
    } else {
      // It's a temp weapon, update in place
      setTempWeapons((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
    }
  }, [setOverrides, setTempWeapons]);

  /** Borra uno propio y devuelve cómo deshacerlo. Los precargados no se borran: se ocultan. */
  const deleteWeapon = useCallback((id: string): (() => void) => {
    const isDefault = DEFAULT_WEAPONS.some((w) => w.id === id);
    if (isDefault) {
      // Can't delete defaults, only hide
      setHiddenIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      return () => setHiddenIds((prev) => prev.filter((x) => x !== id));
    }
    const index = tempWeapons.findIndex((w) => w.id === id);
    const removed = tempWeapons[index];
    setTempWeapons((prev) => prev.filter((w) => w.id !== id));
    return () => { if (removed) setTempWeapons((prev) => (prev.some((w) => w.id === id) ? prev : insertAt(prev, index, removed))); };
  }, [tempWeapons, setHiddenIds, setTempWeapons]);

  const hideWeapon = useCallback((id: string) => {
    setHiddenIds((prev) => prev.includes(id) ? prev : [...prev, id]);
  }, [setHiddenIds]);

  const showWeapon = useCallback((id: string) => {
    setHiddenIds((prev) => prev.filter((x) => x !== id));
  }, [setHiddenIds]);

  /** Vuelve un precargado a su versión original y devuelve cómo deshacerlo. */
  const resetWeapon = useCallback((id: string): (() => void) => {
    const edited = overrides[id];
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    return () => { if (edited) setOverrides((prev) => ({ ...prev, [id]: edited })); };
  }, [overrides, setOverrides]);

  /** Muestra los ocultos sin tocar lo editado ni lo propio. */
  const showAll = useCallback(() => setHiddenIds([]), [setHiddenIds]);

  const resetAll = useCallback(() => {
    setTempWeapons([]);
    setHiddenIds([]);
    setOverrides({});
  }, [setTempWeapons, setHiddenIds, setOverrides]);

  const duplicateAsTemp = useCallback((id: string) => {
    const source = allWeapons.find((w) => w.id === id);
    if (!source) return;
    const copy: Weapon = {
      ...source,
      id: generateId(),
      nombre: `${source.nombre} (copia)`,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };
    setTempWeapons((prev) => [...prev, copy]);
  }, [allWeapons, setTempWeapons]);

  const isModified = useCallback((id: string) => {
    return !!overrides[id];
  }, [overrides]);

  const hiddenCount = hiddenIds.length;
  /** Qué se pierde al volver a los de fábrica */
  const changes = { propios: tempWeapons.length, editados: Object.keys(overrides).length, ocultos: hiddenCount };
  const customCount = tempWeapons.length;

  return {
    weapons,
    allWeapons,
    addWeapon,
    updateWeapon,
    deleteWeapon,
    hideWeapon,
    showWeapon,
    resetWeapon,
    resetAll,
    showAll,
    changes,
    duplicateAsTemp,
    isModified,
    hiddenIds,
    hiddenCount,
    customCount,
  };
}
