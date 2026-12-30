'use client';

import { ARMOR_CLASSES, CLASE_SUBCLASES } from '@/lib/engine/constants';
import { SubclassIcon } from '@/components/icons/CharacterIcons';
import type { ListView } from '@/hooks/useListView';
import type { CatalogArmorSet } from '@/types/armor';
import type { Clase, Subclase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';
import { ArmorSetCards } from './ArmorSetCards';
import { ArmorSetTable, type ArmorSetTableProps } from './ArmorSetTable';

export const ALL_SUBCLASES: Subclase[] = Object.values(CLASE_SUBCLASES).flat();

/** Si el set va en esa subclase. Uno sin subclase (Dragón, Mercenario) sirve para todas las de su clase. */
export function setFitsSubclass(set: CatalogArmorSet, subclase: Subclase): boolean {
  return ALL_SUBCLASES.includes(set.subclase as Subclase)
    ? set.subclase === subclase
    : CLASE_SUBCLASES[set.clase as Clase].includes(subclase);
}

/** Un set de toda la clase está en dos grupos: para comparar se marca por set y subclase. */
export const setKey = (id: string, subclase: Subclase) => `${id}|${subclase}`;

export interface SubclassGroup {
  subclase: Subclase;
  sets: CatalogArmorSet[];
}

/** Sets separados por subclase, en tarjetas o en tabla, con los bonus y la clase de armadura de cada una. */
export function ArmorSetsBySubclass({ view, groups, onView, selectedKeys, onToggleSelect, ...rest }: Omit<ArmorSetTableProps, 'sets' | 'subclase' | 'armorClass' | 'onView' | 'selectedIds' | 'onToggleSelect'> & {
  view: ListView;
  groups: SubclassGroup[];
  onView: (set: CatalogArmorSet, subclase: Subclase) => void;
  /** Sets marcados para comparar (setKey) */
  selectedKeys: string[];
  onToggleSelect: (key: string) => void;
}) {
  const t = useT();
  return (
    <div className="space-y-6">
      {groups.map(({ subclase, sets }) => {
        const props = {
          ...rest, sets, subclase,
          armorClass: ARMOR_CLASSES[subclase],
          onView: (set: CatalogArmorSet) => onView(set, subclase),
          selectedIds: sets.map((s) => s.id).filter((id) => selectedKeys.includes(setKey(id, subclase))),
          onToggleSelect: (id: string) => onToggleSelect(setKey(id, subclase)),
        };
        return (
          <div key={subclase}>
            <h3 className="mb-3 flex flex-wrap items-center gap-2 text-lg font-semibold text-zinc-100">
              <SubclassIcon subclase={subclase} className="h-8 w-8" />
              {t(subclase)}
              <span className="text-sm font-normal text-zinc-400">({sets.length}) · {t('Clase de armadura')} {ARMOR_CLASSES[subclase].toFixed(2)}</span>
            </h3>
            {view === 'cards' ? (
              <ArmorSetCards {...props} />
            ) : (
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg">
                <ArmorSetTable {...props} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
