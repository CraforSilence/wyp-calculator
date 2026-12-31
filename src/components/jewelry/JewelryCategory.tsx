'use client';

import { JEWEL_CATEGORIES, jewelCategory, type JewelCategoryId } from '@/data/craft-jewelry';
import type { JewelryItem } from '@/types/jewelry';
import { useT } from '@/i18n/I18nProvider';

const COLOR: Record<JewelCategoryId, string> = {
  warmaster: 'border-sky-800/60 bg-sky-900/30 text-sky-300',
  epicos: 'border-purple-800/60 bg-purple-900/30 text-purple-200',
  halloween: 'border-orange-800/60 bg-orange-900/30 text-orange-300',
  fuerte: 'border-yellow-800/60 bg-yellow-900/30 text-yellow-200',
  momo: 'border-pink-800/60 bg-pink-900/30 text-pink-300',
  aquantis: 'border-teal-800/60 bg-teal-900/30 text-teal-300',
  supremus: 'border-red-800/60 bg-red-900/30 text-red-300',
};

/** Etiqueta con la categoría de una joya precargada. Nada en las propias. */
export function JewelryCategoryTag({ id }: { id: string }) {
  const t = useT();
  const cat = jewelCategory(id);
  if (!cat) return null;
  return (
    <span title={cat.detail && t(cat.detail)} className={`inline-block whitespace-nowrap rounded border px-1.5 py-0.5 text-xs font-medium ${COLOR[cat.id]}`}>
      {t(cat.label)}
    </span>
  );
}

/** Botones para ver una sola categoría, con cuántas joyas tiene cada una. */
export function JewelryCategoryFilter({ items, value, onChange }: {
  items: JewelryItem[];
  value: JewelCategoryId | null;
  onChange: (id: JewelCategoryId | null) => void;
}) {
  const t = useT();
  const options = JEWEL_CATEGORIES
    .map((c) => ({ ...c, n: items.filter((it) => jewelCategory(it.id)?.id === c.id).length }))
    .filter((c) => c.n > 0);
  const detail = options.find((c) => c.id === value)?.detail;
  const base = 'rounded border px-3 py-1 text-sm font-medium transition-colors cursor-pointer';
  const off = 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500 hover:text-zinc-100';
  const count = (n: number) => <span className="ml-1 text-xs tabular-nums opacity-80">{n}</span>;

  return (
    <div className="mb-5">
      <div role="group" aria-label={t('Categoría')} className="flex flex-wrap gap-1.5">
        <button onClick={() => onChange(null)} aria-pressed={value === null} className={`${base} ${value === null ? 'border-amber-700/60 bg-amber-900/30 text-amber-300' : off}`}>
          {t('Todas')}{count(items.length)}
        </button>
        {options.map((c) => (
          <button key={c.id} onClick={() => onChange(c.id)} aria-pressed={value === c.id} title={c.detail && t(c.detail)} className={`${base} ${value === c.id ? COLOR[c.id] : off}`}>
            {t(c.label)}{count(c.n)}
          </button>
        ))}
      </div>
      {detail && <p className="mt-2 text-sm text-zinc-400">{t(detail)}</p>}
    </div>
  );
}
