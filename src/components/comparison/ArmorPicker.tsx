'use client';

import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { ArmorSetIcon } from '@/components/icons/ArmorSetIcon';
import { CLASE_SUBCLASES } from '@/lib/engine/constants';
import { filterArmorForSubclase } from '@/lib/engine/armor';
import type { Subclase } from '@/types/character';
import type { CatalogArmorSet } from '@/types/armor';
import { useT } from '@/i18n/I18nProvider';

export interface ArmorPickerItem {
  set: CatalogArmorSet;
  totalProt: number;
}

interface ArmorPickerProps {
  items: ArmorPickerItem[];
  selectedIds: string[];
  maxSelected: number;
  onToggle: (id: string) => void;
  /** Color de cada set elegido (el mismo que usa el gráfico de golpes). */
  colorOf: (id: string) => string | undefined;
  ref?: React.Ref<HTMLInputElement>;
}

const CLASES = ['Todas', 'Guerrero', 'Arquero', 'Mago'] as const;

/** Normaliza para buscar sin importar tildes ni mayusculas */
function norm(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function ArmorPicker({ items, selectedIds, maxSelected, onToggle, colorOf, ref }: ArmorPickerProps) {
  const t = useT();
  const [query, setQuery] = useState('');
  const [clase, setClase] = useState<(typeof CLASES)[number]>('Todas');
  const [subclase, setSubclase] = useState<string>('Todas');
  const subclases = clase === 'Todas' ? [] : CLASE_SUBCLASES[clase];

  const filtered = useMemo(() => {
    const terms = norm(query).split(/\s+/).filter(Boolean);
    return items
      .filter(({ set }) => {
        if (clase !== 'Todas' && set.clase !== clase) return false;
        if (subclase !== 'Todas' && set.subclase !== subclase) return false;
        if (terms.length === 0) return true;
        const haystack = norm(`${set.nombre} ${t(set.clase)} ${set.subclase ? t(set.subclase) : ''} ${set.notas ?? ''}`);
        return terms.every((term) => haystack.includes(term));
      })
      .sort((a, b) => a.set.nombre.localeCompare(b.set.nombre));
  }, [items, query, clase, subclase, t]);

  const full = selectedIds.length >= maxSelected;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
      <div className="relative sm:flex-1 sm:max-w-md">
        <svg className="w-4 h-4 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
        </svg>
        <input
          ref={ref}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Buscar set por nombre o subclase...")}
          className="w-full bg-zinc-800 border border-zinc-700 rounded pl-8 pr-2.5 py-1.5 text-base text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 transition-colors"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CLASES.map((c) => (
          <button
            key={c}
            onClick={() => { setClase(c); setSubclase('Todas'); }}
            className={`px-2.5 py-0.5 rounded text-sm border transition-colors cursor-pointer ${
              clase === c
                ? 'bg-amber-900/30 border-amber-700 text-amber-300'
                : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
            }`}
          >
            {t(c)}
          </button>
        ))}
      </div>
      </div>

      {subclases.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {['Todas', ...subclases].map((sc) => (
            <button
              key={sc}
              onClick={() => setSubclase(sc)}
              className={`px-2.5 py-0.5 rounded text-sm border transition-colors cursor-pointer ${
                subclase === sc
                  ? 'bg-cyan-900/30 border-cyan-700 text-cyan-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {t(sc)}
            </button>
          ))}
        </div>
      )}

      <div className="max-h-80 overflow-y-auto rounded border border-zinc-800 p-1.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1.5 content-start">
        {filtered.length === 0 && (
          <div className="py-6 col-span-full text-center text-base text-zinc-400">{t("No hay sets que coincidan.")}</div>
        )}
        {filtered.map(({ set, totalProt }) => {
          const isSelected = selectedIds.includes(set.id);
          const disabled = !isSelected && full;
          const color = colorOf(set.id);
          return (
            <button
              key={set.id}
              onClick={() => onToggle(set.id)}
              disabled={disabled}
              title={disabled ? t('Máximo {n} sets. Quitá uno para agregar otro.', { n: maxSelected }) : undefined}
              className={`w-full flex items-start gap-2.5 px-2.5 py-2 text-left rounded border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                isSelected ? 'bg-amber-900/15 border-amber-700/50' : 'border-zinc-800/70 hover:bg-zinc-800/60'
              }`}
            >
              <ArmorSetIcon set={set} />
              {/* Nombre arriba con todo el ancho; quién lo usa y la protección en la línea de abajo */}
              <div className="min-w-0 flex-1">
                <div className={`text-base font-semibold leading-snug break-words ${isSelected ? 'text-amber-300' : 'text-zinc-100'}`}>{set.nombre}</div>
                <div className="text-sm text-zinc-400 leading-snug mt-0.5">
                  {t(set.subclase ?? set.clase)} &middot; {t('{n} piezas', { n: Object.keys((set.subclase ? filterArmorForSubclase(set, set.subclase as Subclase) : set).pieces).length })}
                </div>
                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-zinc-400">
                    {t("Prot.")} <span className="font-semibold text-amber-300 tabular-nums">{Math.round(totalProt)}</span>
                  </span>
                  {!set.isDefault && <Badge variant="info">{t("Propio")}</Badge>}
                </div>
              </div>
              <span
                className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold border ${
                  isSelected ? 'text-white border-transparent' : 'border-zinc-600 text-zinc-300'
                }`}
                style={isSelected && color ? { backgroundColor: color } : undefined}
                aria-hidden
              >
                {isSelected ? '✓' : '+'}
              </span>
            </button>
          );
        })}
      </div>
      <div className="text-sm text-zinc-400 mt-2">
        {t('{n} de {total} sets', { n: filtered.length, total: items.length })}
      </div>
    </div>
  );
}
