'use client';

import { Fragment, useMemo, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import type { TFunction } from '@/i18n/I18nProvider';
import { MATERIAL_GROUPS, MATERIAL_RECIPES, isCraftable, norm, usagesOf, type MaterialRecipe } from '@/data/materials';
import { formatHms, type Price } from '@/data/upgrades';
import { ItemIcon } from './ItemIcon';

const num = (n: number) => n.toLocaleString('es-AR');

function PriceTag({ price, t }: { price: Price; t: TFunction }) {
  return (
    <span className="tabular-nums">
      {price.gold ? <span className="text-yellow-200">{num(price.gold)} <span className="text-sm text-yellow-200/70">{t('oro')}</span></span> : null}
      {price.wmc ? <span className="text-sky-200">{num(price.wmc)} <span className="text-sm text-sky-200/70">{t('M. Warmaster')}</span></span> : null}
    </span>
  );
}

export function Materials({ group, query, onQuery, t }: {
  /** Grupo elegido en el menú; null: todas. Con una búsqueda no cuenta */
  group: string | null;
  query: string;
  onQuery: (q: string) => void;
  t: TFunction;
}) {
  const q = norm(query.trim());
  const inputRef = useRef<HTMLInputElement>(null);
  // Al tocar un ingrediente: buscarlo y volver al buscador para ver el resultado
  const pick = (name: string) => {
    onQuery(name);
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Busca por el nombre del material o por lo que pide
  const list = useMemo(
    () => (q ? MATERIAL_RECIPES.filter((r) => norm(r.name).includes(q) || r.inputs.some((i) => norm(i.name).includes(q))) : MATERIAL_GROUPS.find((g) => g.id === group)?.recipes ?? MATERIAL_RECIPES),
    [q, group],
  );

  return (
    <>
      <Card>
        <p className="text-base text-zinc-200">
          {t('Recetas de materiales del Craftmaster. Buscá un material o un ingrediente entre todas: por ejemplo "savia" muestra todo lo que lleva Savia de árbol. Tocá un ingrediente que también se craftea para ir a su receta.')}
        </p>
        <div className="mt-3 relative">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={t('Buscar material o ingrediente…')}
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-base text-zinc-100 placeholder:text-zinc-500 focus:border-amber-600 focus:outline-none"
            aria-label={t('Buscar material o ingrediente')}
          />
        </div>
        <p className="mt-2 text-sm text-zinc-400">
          {t('{n} de {total} recetas', { n: list.length, total: MATERIAL_RECIPES.length })}
        </p>
      </Card>

      {list.length === 0 ? (
        <p className="text-base text-zinc-400">{t('Nada coincide con esa búsqueda.')}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:items-start">
          {list.map((r) => <MaterialCard key={r.name} r={r} t={t} onPick={pick} highlight={q} />)}
        </div>
      )}
    </>
  );
}

function MaterialCard({ r, t, onPick, highlight }: { r: MaterialRecipe; t: TFunction; onPick: (s: string) => void; highlight: string }) {
  const uses = usagesOf(r.name);
  const item = (name: string, qty?: number) => {
    const craftable = isCraftable(name);
    const hit = highlight && norm(name).includes(highlight);
    const label = <span className="inline-flex items-center gap-1.5">{qty !== undefined && <b className="tabular-nums text-amber-200">{qty} ×</b>}<ItemIcon name={name} />{t(name)}</span>;
    return craftable ? (
      <button
        onClick={() => onPick(name)}
        className={`text-left underline decoration-dotted decoration-amber-500/60 underline-offset-4 hover:text-amber-200 cursor-pointer ${hit ? 'text-amber-200' : 'text-zinc-200'}`}
        title={t('Ver su receta')}
      >
        {label}
      </button>
    ) : (
      <span className={hit ? 'text-amber-200' : 'text-zinc-200'}>{label}</span>
    );
  };

  return (
    <Card>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-amber-200"><ItemIcon name={r.name} className="h-9 w-9 rounded border border-zinc-700" />{t(r.name)}</h3>
        <span className="shrink-0 rounded border border-zinc-700 px-1.5 py-0.5 text-sm text-zinc-300">{t('Receta nivel {n}', { n: r.level })}</span>
      </div>

      <div className="mt-2">
        <div className="text-sm font-semibold uppercase tracking-wide text-sky-300">{t('Pide')}</div>
        <ul className="mt-1 space-y-1 text-base">
          {r.inputs.map((i) => <li key={i.name}>{item(i.name, i.qty)}</li>)}
        </ul>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <div className="flex justify-between gap-2"><dt className="text-zinc-400">{t('Nivel de crafting')}</dt><dd className="tabular-nums font-semibold text-amber-200">{r.craftingLevel}</dd></div>
        <div className="flex justify-between gap-2"><dt className="text-zinc-400">{t('Éxito')}</dt><dd className={`tabular-nums font-semibold ${r.success >= 90 ? 'text-emerald-300' : r.success >= 80 ? 'text-lime-300' : 'text-orange-300'}`}>{r.success}%</dd></div>
        <div className="flex justify-between gap-2"><dt className="text-zinc-400">{t('Tiempo')}</dt><dd className="tabular-nums text-sky-200">{formatHms(r.seconds)}</dd></div>
        <div className="flex justify-between gap-2"><dt className="text-zinc-400">{t('Experiencia')}</dt><dd className="tabular-nums text-violet-200">{r.exp}</dd></div>
        <div className="col-span-2 flex justify-between gap-2"><dt className="text-zinc-400">{t('Costo')}</dt><dd className="font-semibold"><PriceTag price={r.cost} t={t} /></dd></div>
      </dl>

      {uses.length > 0 && (
        <div className="mt-3 border-t border-zinc-800 pt-2">
          <div className="text-sm font-semibold uppercase tracking-wide text-sky-300">{t('Se usa en')}</div>
          <div className="mt-1 flex flex-wrap gap-1.5 text-sm">
            {uses.map((u) => (
              <Fragment key={u.kind + u.name}>
                {u.kind === 'material' ? (
                  <button
                    onClick={() => onPick(u.name)}
                    className="rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-zinc-200 hover:border-amber-600/60 hover:text-amber-200 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1"><ItemIcon name={u.name} />{t(u.name)}</span> <b className="tabular-nums text-amber-300/90">×{u.qty}</b>
                  </button>
                ) : (
                  <span className="rounded border border-cyan-900/60 bg-cyan-950/30 px-2 py-0.5 text-cyan-200">
                    {t('Mejora')}: {u.name.split(' → ').map((x) => t(x)).join(' → ')} <span className="text-cyan-200/60 tabular-nums">×{u.qty}</span>
                  </span>
                )}
              </Fragment>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
