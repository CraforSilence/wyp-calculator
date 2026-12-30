'use client';

import type { ListView } from '@/hooks/useListView';
import type { JewelryItemSlot } from '@/types/jewelry';
import { useT } from '@/i18n/I18nProvider';
import { JewelryCards } from './JewelryCards';
import { JewelryTable, type JewelryTableProps } from './JewelryTable';

const GROUPS: { slot: JewelryItemSlot; label: string }[] = [
  { slot: 'amuleto', label: 'Amuletos' },
  { slot: 'anillo', label: 'Anillos' },
];

/** Joyas separadas en amuletos y anillos, en tarjetas o en tabla. */
export function JewelryBySlot({ view, items, ...rest }: JewelryTableProps & { view: ListView }) {
  const t = useT();
  return (
    <div className="space-y-6">
      {GROUPS.map(({ slot, label }) => {
        const group = items.filter((it) => it.slot === slot);
        if (group.length === 0) return null;
        return (
          <div key={slot}>
            <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-zinc-100">
              <img src={`/icons/${slot}.svg`} alt="" className="h-6 w-6 object-contain" />
              {t(label)}
              <span className="text-sm font-normal text-zinc-400">({group.length})</span>
            </h3>
            {view === 'cards' ? (
              <JewelryCards items={group} {...rest} />
            ) : (
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg">
                <JewelryTable items={group} {...rest} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
