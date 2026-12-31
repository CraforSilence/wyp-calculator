'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IconSelect } from '@/components/ui/IconSelect';
import { useT } from '@/i18n/I18nProvider';

// Navegación en dos pasos de las páginas de Crafteo: qué querés ver (pestañas grandes, arriba) y, si hace falta, cuál
// (índice al costado; en pantallas chicas, un desplegable). Los textos se traducen acá.

export interface NavEntry {
  id: string;
  name: string;
  detail?: string;
  /** Cantidad, a la derecha */
  count?: number;
}
export interface NavGroup {
  /** "A · B" se traduce por partes. Vacío: sin título */
  label: string;
  entries: NavEntry[];
}
export interface NavKind {
  id: string;
  label: string;
  icon: string;
  groups: NavGroup[];
}
export interface Place { kind: string; entry: string }

export const entriesOf = (kind: NavKind) => kind.groups.flatMap((g) => g.entries);

/** "#armas/thorkul" → tipo y entrada. Lo que falte o no exista cae en el primero. */
function parsePlace(kinds: NavKind[], hash: string, oldHash: Record<string, string>): Place {
  const raw = hash.replace(/^#/, '');
  const [kindId, entryId] = (oldHash[raw] ?? raw).split('/');
  const kind = kinds.find((k) => k.id === kindId) ?? kinds[0];
  const all = entriesOf(kind);
  return { kind: kind.id, entry: (all.find((e) => e.id === entryId) ?? all[0])?.id ?? '' };
}

const NO_OLD_HASH: Record<string, string> = {};

/** El lugar elegido, en la URL para poder compartirlo. `kinds` y `oldHash` tienen que ser constantes. */
export function useCraftPlace(kinds: NavKind[], oldHash = NO_OLD_HASH) {
  const [place, setPlace] = useState(() => parsePlace(kinds, '', oldHash));
  const contentRef = useRef<HTMLElement>(null);

  // El hash se lee recién en el cliente; también sigue los botones atrás/adelante
  useEffect(() => {
    const sync = () => setPlace(parsePlace(kinds, window.location.hash, oldHash));
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [kinds, oldHash]);

  const go = (kindId: string, entryId: string) => {
    const next = parsePlace(kinds, `${kindId}/${entryId}`, oldHash);
    setPlace(next);
    history.replaceState(null, '', `#${next.kind}${next.entry && `/${next.entry}`}`);
    // replaceState no avisa: el menú de arriba marca "Mapa de materiales" según el hash
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    // Si estaba más abajo, vuelve al principio de lo que eligió
    const el = contentRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  };

  return { place, go, contentRef };
}

export function CraftNav({ kinds, place, go, contentRef, tabsLabel, indexLabel, marker, onHover, children }: {
  kinds: NavKind[];
  /** Nombres de las dos partes del menú, sin traducir */
  tabsLabel: string;
  indexLabel: string;
  /** Punto o miniatura de cada entrada */
  marker?: (id: string) => ReactNode;
  onHover?: (id: string | null) => void;
  children: ReactNode;
} & ReturnType<typeof useCraftPlace>) {
  const t = useT();
  const kind = kinds.find((k) => k.id === place.kind)!;
  const groupLabel = (g: NavGroup) => g.label.split(' · ').map((x) => t(x)).join(' · ');
  const hasIndex = kind.groups.length > 0;

  return (
    <div>
      <nav className="mb-5 grid auto-cols-fr grid-flow-col border-b border-zinc-800 sm:flex sm:gap-2" aria-label={t(tabsLabel)}>
        {kinds.map((k) => {
          const active = k.id === kind.id;
          return (
            <button
              key={k.id}
              onClick={() => go(k.id, place.entry)}
              aria-pressed={active}
              className={`-mb-px flex flex-col items-center justify-center gap-1 border-b-2 px-1 pb-2.5 pt-1 text-sm font-semibold transition-colors cursor-pointer sm:flex-row sm:gap-2 sm:px-4 sm:text-lg ${
                active ? 'border-amber-500 text-amber-300' : 'border-transparent text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
              }`}
            >
              <img src={k.icon} alt="" className="h-7 w-7 object-contain" />
              {t(k.label)}
            </button>
          );
        })}
      </nav>

      <div className={hasIndex ? 'lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-6' : ''}>
        {hasIndex && (
          <>
            <div className="mb-4 lg:hidden">
              <IconSelect
                label={t(indexLabel)}
                value={place.entry}
                onChange={(id) => go(kind.id, id)}
                options={kind.groups.flatMap((g) => g.entries.map((e) => ({
                  value: e.id,
                  label: `${t(e.name)}${e.detail ? ` (${t(e.detail)})` : ''}${e.count !== undefined ? ` (${e.count})` : ''}`,
                  group: g.label ? groupLabel(g) : undefined,
                })))}
                renderIcon={marker && ((id) => <span className="flex items-center">{marker(id)}</span>)}
                className="w-full"
              />
            </div>

            <nav className="sticky top-20 hidden max-h-[calc(100vh-6rem)] space-y-4 overflow-y-auto lg:block" aria-label={t(indexLabel)}>
              {kind.groups.map((g) => (
                <div key={g.label}>
                  {g.label && <h2 className="mb-1 px-3 text-sm font-medium text-zinc-400">{groupLabel(g)}</h2>}
                  <ul>
                    {g.entries.map((e) => {
                      const active = e.id === place.entry;
                      return (
                        <li key={e.id}>
                          <button
                            onClick={() => go(kind.id, e.id)}
                            onMouseEnter={onHover && (() => onHover(e.id))}
                            onMouseLeave={onHover && (() => onHover(null))}
                            aria-current={active || undefined}
                            className={`flex w-full items-baseline gap-2 rounded-md px-3 py-1.5 text-left text-base transition-colors cursor-pointer ${
                              active ? 'bg-zinc-800 font-semibold text-zinc-50' : 'text-zinc-300 hover:bg-zinc-900 hover:text-zinc-100'
                            }`}
                          >
                            {marker && <span className="flex shrink-0 items-center self-center">{marker(e.id)}</span>}
                            <span className="min-w-0 flex-1 leading-snug">
                              {t(e.name)}
                              {e.detail && <span className="block text-xs font-normal text-zinc-400">{t(e.detail)}</span>}
                            </span>
                            {e.count !== undefined && <span className="shrink-0 text-sm font-normal tabular-nums text-zinc-400">{e.count}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </>
        )}

        <section ref={contentRef} className="min-w-0 scroll-mt-20 space-y-3">{children}</section>
      </div>
    </div>
  );
}
