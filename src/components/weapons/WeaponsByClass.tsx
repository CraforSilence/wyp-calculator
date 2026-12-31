'use client';

import type { ListView } from '@/hooks/useListView';
import type { Weapon, WeaponCalcResult } from '@/types/weapon';
import { ClassIcon } from '@/components/icons/CharacterIcons';
import { WeaponIcon } from '@/components/icons/WeaponIcon';
import type { Clase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';
import { WeaponCard } from './WeaponCard';
import { WeaponTable } from './WeaponTable';

export interface WeaponItem {
  weapon: Weapon;
  result: WeaponCalcResult;
}

export interface WeaponListActions {
  isModified: (id: string) => boolean;
  onView: (item: WeaponItem) => void;
  onEdit: (weapon: Weapon) => void;
  onDelete: (weapon: Weapon) => void;
  onDuplicate: (weapon: Weapon) => void;
  onShare: (weapon: Weapon) => void;
  /** Solo las armas base: vuelve a la original */
  onReset?: (weapon: Weapon) => void;
}

/** Agrupa por clase y tipo, respetando el orden en que llegan; dentro de cada tipo, por DPS. */
function group(items: WeaponItem[]) {
  const map = new Map<string, Map<string, WeaponItem[]>>();
  for (const item of items) {
    const { clase, subcategoria } = item.weapon;
    if (!map.has(clase)) map.set(clase, new Map());
    const types = map.get(clase)!;
    if (!types.has(subcategoria)) types.set(subcategoria, []);
    types.get(subcategoria)!.push(item);
  }
  for (const types of map.values()) {
    for (const list of types.values()) list.sort((a, b) => b.result.dpsEfectivo - a.result.dpsEfectivo);
  }
  return map;
}

/** Armas separadas por clase y tipo, en tarjetas o en tabla. */
export function WeaponsByClass({ view, items, ...actions }: WeaponListActions & { view: ListView; items: WeaponItem[] }) {
  const t = useT();
  const { isModified, onView, onEdit, onDelete, onDuplicate, onShare, onReset } = actions;
  return (
    <div className="space-y-6">
      {Array.from(group(items).entries()).map(([clase, types]) => (
        <div key={clase}>
          <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-zinc-100">
            <ClassIcon clase={clase as Clase} className="h-7 w-7" />
            {t(clase)}
          </h3>
          {Array.from(types.entries()).map(([type, list]) => (
            <div key={type} className="mb-4">
              <h4 className="text-base font-medium text-zinc-300 mb-2 flex items-center gap-1.5">
                <WeaponIcon subcategoria={type} className="w-5 h-5" /> {t(type)} ({list.length})
              </h4>
              {view === 'list' ? (
                <WeaponTable items={list} {...actions} />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {list.map((item) => {
                    const { weapon, result } = item;
                    const modified = isModified(weapon.id);
                    return (
                      <WeaponCard
                        key={weapon.id}
                        weapon={weapon}
                        calcResult={result}
                        onView={() => onView(item)}
                        onEdit={() => onEdit(weapon)}
                        onDelete={() => onDelete(weapon)}
                        onDuplicate={() => onDuplicate(weapon)}
                        onShare={() => onShare(weapon)}
                        onReset={onReset && modified ? () => onReset(weapon) : undefined}
                        isModified={modified}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
