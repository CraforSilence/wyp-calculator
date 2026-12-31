'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { SubclassIcon } from '@/components/icons/CharacterIcons';
import { JEWELRY_BONUS_LABELS } from '@/lib/engine/constants';
import { ATTR_LABELS } from '@/lib/character';
import { bonusText } from '@/lib/bonusDisplay';
import {
  MAX_SAVED, RESTORE_KEYS, SIM_PARTS, assignSlots, diffPct, type SavedSim, type SimPart, type SimSide, type SimSnapshot,
} from '@/lib/simCompare';
import { writeStored } from '@/hooks/useLocalStorage';
import type { useSavedSims } from '@/hooks/useSavedSims';
import type { JewelryBonusType } from '@/types/jewelry';
import { rich, useI18n, type TFunction } from '@/i18n/I18nProvider';
import { TextButton } from './SimShared';

/**
 * Un color por simulación, siempre acompañado de su letra. Sin verde ni rojo: acá quieren decir mejor y peor.
 * Validados para daltonismo sobre el fondo de la tarjeta; si se cambia uno, volver a validarlos juntos.
 */
const COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#9887ef'];
/** La última simulación, todavía sin guardar */
const UNSAVED_COLOR = '#a1a1aa';

interface Row extends SimSnapshot {
  nombre: string;
  letra: string;
  color: string;
  guardada: boolean;
}

type Metric = 'promedio' | 'dps' | 'normal' | 'critico';
const METRICS: { id: Metric; label: string }[] = [
  { id: 'promedio', label: 'Daño por golpe' },
  { id: 'dps', label: 'Daño por segundo' },
  { id: 'normal', label: 'Golpe normal' },
  { id: 'critico', label: 'Golpe crítico' },
];

const PART_LABELS: Record<SimPart, [ofensiva: string, defensiva: string]> = {
  subclase: ['Tu subclase', 'Tu subclase'],
  arma: ['Tu arma', 'Su arma'],
  flechas: ['Tus flechas', 'Sus flechas'],
  atributos: ['Tus atributos', 'Tus atributos'],
  joyeria: ['Tu joyería', 'Tu joyería'],
  armadura: ['Su armadura', 'Tu armadura'],
  enemigo: ['El enemigo', 'El enemigo'],
  atributoEnemigo: ['Su atributo', 'Su atributo'],
  joyeriaEnemiga: ['Su joyería', 'Su joyería'],
  poderes: ['Poderes y buffs', 'Poderes y buffs'],
};

/** Menos de medio punto es ruido del sorteo. */
const isSame = (pct: number) => Math.abs(pct) < 0.5;

/** "+12%" en verde o rojo: hacer más daño es bueno, recibir más es malo. */
export function DiffBadge({ value, reference, side, small = false }: { value: number; reference: number; side: SimSide; small?: boolean }) {
  const { t } = useI18n();
  const pct = diffPct(value, reference);
  if (pct === null) return null;
  const same = isSame(pct);
  const good = side === 'ofensiva' ? pct > 0 : pct < 0;
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border font-semibold tabular-nums ${small ? 'px-1.5 text-sm' : 'px-2.5 py-0.5 text-base'} ${
      same ? 'border-zinc-700 bg-zinc-800 text-zinc-300' : good ? 'border-emerald-700/60 bg-emerald-500/10 text-emerald-300' : 'border-red-800/60 bg-red-500/10 text-red-300'
    }`}
    >
      {same ? t('Igual') : <><span aria-hidden>{pct > 0 ? '▲' : '▼'} </span>{pct > 0 ? '+' : ''}{pct}%</>}
    </span>
  );
}

function Letter({ row }: { row: Row }) {
  return (
    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-base font-bold text-zinc-950" style={{ backgroundColor: row.color }}>
      {row.letra}
    </span>
  );
}

/** Los 10 golpes como barras, todas las simulaciones con la misma escala. */
function HitBars({ row, max }: { row: Row; max: number }) {
  const { t } = useI18n();
  return (
    <>
      <div className="flex h-32 items-end gap-0.5 border-b border-zinc-700 pt-6" aria-hidden>
        {row.golpes.map((g, i) => (
          <span key={i} className="group relative flex h-full flex-1 items-end">
            <span
              className="w-full rounded-t group-hover:brightness-125"
              style={{ height: `${Math.max(3, (g.d / max) * 100)}%`, backgroundColor: g.c ? '#dc2626' : row.color }}
            />
            <span className="pointer-events-none absolute -top-6 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-zinc-700 px-1.5 text-sm text-zinc-50 group-hover:block">{g.d}</span>
          </span>
        ))}
      </div>
      <p className="mt-1.5 flex flex-wrap gap-1">
        {row.golpes.map((g, i) => (
          <span key={i} className={`rounded px-1 text-sm tabular-nums ${g.c ? 'bg-red-600 font-semibold text-white' : 'bg-zinc-800 text-zinc-200'}`}>
            {g.d}{g.c && <span className="sr-only"> {t('crítico')}</span>}
          </span>
        ))}
      </p>
    </>
  );
}

/** Una línea de una lista (un bonus, un poder); `id` es para compararla con la misma de la referencia. */
interface Item { id: string; name: string; value: string }

const jewelryItems = (list: SimSnapshot['joyeria'], t: TFunction): Item[] => Object.entries(list).map(([k, v]) => {
  const [name, value] = bonusText(t(JEWELRY_BONUS_LABELS[k as JewelryBonusType] ?? k), v);
  return { id: k, name, value };
});

/** Lo que se muestra en cada parte: un texto o una lista. */
function partContent(row: SimSnapshot, part: SimPart, side: SimSide, t: TFunction, lang: 'es' | 'en'): string | Item[] {
  const attr = `${t(ATTR_LABELS[row.atributo.stat])} ${row.atributo.valor}`;
  switch (part) {
    case 'subclase': return t(side === 'ofensiva' ? row.atacante : row.defensor);
    case 'enemigo': return t(side === 'ofensiva' ? row.defensor : row.atacante);
    case 'arma': return row.arma;
    case 'flechas': return row.flechas || t('sin flechas');
    case 'atributos': case 'atributoEnemigo': return attr;
    case 'armadura': return row.armadura || t('sin armadura');
    case 'joyeria': return jewelryItems(row.joyeria, t);
    case 'joyeriaEnemiga': return jewelryItems(row.joyeriaEnemiga, t);
    case 'poderes': return row.poderes.map((p) => ({ id: p.es, name: p[lang], value: t('Nv {n}', { n: p.nivel }) }));
  }
}

/** Una lista contra la de la referencia: lo que se agregó o cambió resaltado, lo que falta tachado. */
function ItemList({ items, reference }: { items: Item[]; reference?: Item[] }) {
  const { t } = useI18n();
  const missing = reference?.filter((r) => !items.some((i) => i.id === r.id)) ?? [];
  if (!items.length && !missing.length) return <span className="text-zinc-400">{t('nada')}</span>;
  return (
    <ul className="space-y-0.5">
      {items.map((i) => {
        const before = reference?.find((r) => r.id === i.id);
        const changed = reference && before?.value !== i.value;
        return (
          <li key={i.id} className={changed ? 'text-amber-200' : ''}>
            {i.name} <strong className="tabular-nums">{i.value}</strong>
            {changed && <span className="text-sm text-amber-300/80"> ({before ? t('antes {valor}', { valor: before.value }) : t('nuevo')})</span>}
          </li>
        );
      })}
      {missing.map((i) => (
        <li key={i.id} className="text-zinc-400"><s>{i.name} {i.value}</s> <span className="text-sm">({t('no está')})</span></li>
      ))}
    </ul>
  );
}

/** Guardar la última simulación y verla en columnas contra las guardadas. */
export function SimComparar({ side, sims, current, stale, defaultName }: {
  side: SimSide;
  sims: ReturnType<typeof useSavedSims>;
  /** La última simulación. null si no hay o es de antes de que se pudiera guardar. */
  current: SimSnapshot | null;
  stale: boolean;
  defaultName: string;
}) {
  const { t, lang } = useI18n();
  const { toast } = useToast();
  const [restoring, setRestoring] = useState<Row | null>(null);
  const { saved, reference, full, save, rename, remove, setReference } = sims;
  const unsaved = current && !saved.some((s) => s.id === current.id) ? current : null;
  if (!saved.length && !unsaved) return null;

  const slots = assignSlots(saved);
  const rows: Row[] = saved.map((s: SavedSim, i) => ({
    ...s, guardada: true, letra: String.fromCharCode(65 + slots[i]), color: COLORS[slots[i]] ?? UNSAVED_COLOR,
  }));
  if (unsaved) rows.push({ ...unsaved, nombre: stale ? t('Última simulación (antes de tus cambios)') : t('Última simulación, sin guardar'), guardada: false, letra: '•', color: UNSAVED_COLOR });
  const ref = rows.find((r) => r.id === reference?.id);

  // El golpe crítico puede faltar si el arma nunca lo hizo: un 0 no compite
  const bestOf = (m: Metric) => {
    const values = rows.map((r) => r[m]).filter((v) => v > 0);
    return side === 'ofensiva' ? Math.max(...values) : Math.min(...values);
  };
  const maxHit = Math.max(...rows.flatMap((r) => r.golpes.map((g) => g.d)), 1);
  const allSame = (p: SimPart) => rows.every((r) => (r.partes[p] ?? '') === (rows[0].partes[p] ?? ''));
  // Las que no aplican a esta pregunta (o a nadie, como flechas sin arqueros) no se muestran
  const parts = SIM_PARTS.filter((p) => rows.some((r) => r.partes[p]));
  const different = parts.filter((p) => !allSame(p));
  const equal = parts.filter(allSame);

  const verdict = () => {
    if (!ref || rows.length < 2) return null;
    const sorted = [...rows].sort((a, b) => (side === 'ofensiva' ? b.promedio - a.promedio : a.promedio - b.promedio));
    const best = sorted[0];
    const other = best.id === ref.id ? sorted[1] : ref;
    const pct = Math.abs(diffPct(best.promedio, other.promedio) ?? 0);
    const tag = (r: Row) => <span className="inline-flex items-center gap-1.5 align-middle"><Letter row={r} /><strong className="text-zinc-50">{r.nombre}</strong></span>;
    return (
      <div className="mt-3 rounded-lg border border-emerald-700/50 bg-emerald-500/5 px-4 py-3 text-lg leading-9 text-zinc-200" data-testid="sim-veredicto">
        {isSame(pct)
          ? rich(t, '{mejor} y {otra} dan prácticamente lo mismo.', { mejor: tag(best), otra: tag(other) })
          : rich(t, side === 'ofensiva' ? '{mejor} es la que más daño hace: {pct} más que {otra}.' : '{mejor} es la que menos daño recibe: {pct} menos que {otra}.', {
            mejor: tag(best), otra: tag(other), pct: <strong className="text-emerald-300">{pct}%</strong>,
          })}
      </div>
    );
  };

  const label = 'sticky left-0 z-20 w-24 min-w-24 bg-zinc-900 py-2.5 pr-3 text-left align-top text-sm font-medium text-zinc-300 sm:w-36 sm:min-w-36 sm:text-base';
  const cell = 'border-l border-zinc-800 px-3 py-2.5 align-top';
  const group = (text: string, note?: string) => (
    <tr>
      <th colSpan={rows.length + 1} scope="colgroup" className="border-t border-zinc-700 pb-1 pt-4 text-left">
        <span className="sticky left-0 inline-block text-sm font-semibold uppercase tracking-wider text-amber-400">
          {text}{note && <span className="ml-2 font-normal normal-case tracking-normal text-zinc-400">{note}</span>}
        </span>
      </th>
    </tr>
  );
  const content = (c: string | Item[], reference?: string | Item[]) => (typeof c === 'string'
    ? c
    : <ItemList items={c} reference={Array.isArray(reference) ? reference : undefined} />);

  const restore = () => {
    if (!restoring?.datos) return;
    writeStored(RESTORE_KEYS[side], restoring.datos);
    toast(t('Listo: volviste al build de "{nombre}"', { nombre: restoring.nombre }), 'success');
    setRestoring(null);
  };

  return (
    <section id="sim-comparar" className="scroll-mt-20 rounded-lg border border-zinc-800 bg-zinc-900 p-4" aria-label={t('Comparar simulaciones')}>
      <h3 className="text-lg font-semibold text-zinc-100">{t('Comparar simulaciones')}</h3>
      <p className="mt-1 text-base text-zinc-300">
        {!saved.length
          ? t('Guardá esta simulación, cambiá algo del Build o del enemigo y volvé a simular: acá vas a ver cuál conviene.')
          : rows.length === 1
            ? t('Guardada. Ahora cambiá algo (otra arma, otra joya, otro set) y volvé a simular para ver la diferencia.')
            : side === 'ofensiva'
              ? t('Más daño es mejor. Para saber cuánto aporta algo, cambiá una sola cosa por vez.')
              : t('Menos daño es mejor. Para saber cuánto aporta algo, cambiá una sola cosa por vez.')}
      </p>

      {verdict()}

      {unsaved && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button onClick={() => save(unsaved, defaultName)} disabled={full}>{t('Guardar para comparar')}</Button>
          {full && <p className="text-base text-amber-300">{t('Ya tenés {n} guardadas: borrá una para guardar esta.', { n: MAX_SAVED })}</p>}
        </div>
      )}

      {saved.length > 0 && (
        <>
          <div className="relative mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={t('Tabla de comparación')}>
            <table className="w-full border-separate border-spacing-0 text-base text-zinc-200">
              <thead>
                <tr>
                  <td className={label} />
                  {rows.map((r) => {
                    const isRef = r.id === ref?.id;
                    return (
                      <th
                        key={r.id}
                        scope="col"
                        data-testid="sim-guardada"
                        className={`min-w-40 border-l border-t-4 border-l-zinc-800 px-3 pb-3 pt-3 text-left align-top font-normal sm:min-w-52 ${rows.length === 1 ? '' : 'w-[1%]'}`}
                        style={{ borderTopColor: r.color, width: `${100 / rows.length}%` }}
                      >
                        <div className="flex items-start gap-2">
                          <Letter row={r} />
                          {r.guardada ? (
                            <textarea
                              rows={2}
                              value={r.nombre}
                              onChange={(e) => rename(r.id, e.target.value.replace(/\n/g, ' '))}
                              onBlur={() => { if (!r.nombre.trim()) rename(r.id, t('Simulación sin nombre')); }}
                              maxLength={80}
                              aria-label={t('Nombre de la simulación')}
                              className="-mt-0.5 min-w-0 flex-1 resize-none rounded border border-transparent bg-transparent px-1 py-0.5 text-base font-semibold leading-snug text-zinc-50 [field-sizing:content] hover:border-zinc-700 focus:border-amber-500 focus:outline-none"
                            />
                          ) : <span className="flex-1 font-semibold leading-snug text-zinc-50">{r.nombre}</span>}
                        </div>
                        <div className="mt-2 flex min-h-8 flex-wrap items-center gap-2">
                          <SubclassIcon subclase={side === 'ofensiva' ? r.atacante : r.defensor} className="h-6 w-6 shrink-0" />
                          {isRef
                            ? <span className="rounded-full border border-zinc-500 bg-zinc-800 px-2.5 py-0.5 text-sm text-zinc-100">{t('Referencia')}</span>
                            : r.guardada && <TextButton onClick={() => setReference(r.id)}>{t('Usar como referencia')}</TextButton>}
                        </div>
                        {r.guardada && (
                          <div className="-mx-2 flex flex-wrap">
                            {r.datos && <TextButton onClick={() => setRestoring(r)}>{t('Volver a este build')}</TextButton>}
                            <TextButton danger onClick={() => remove(r.id)}>{t('Eliminar')}</TextButton>
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {group(t('Resultado'), ref && rows.length > 1 ? t('diferencia contra {letra}', { letra: ref.letra }) : undefined)}
                {METRICS.map((m, i) => {
                  const best = bestOf(m.id);
                  const max = Math.max(...rows.map((r) => r[m.id]), 1);
                  const tie = rows.every((r) => isSame(diffPct(r[m.id], best) ?? 0));
                  return (
                    <tr key={m.id}>
                      <th scope="row" className={label}>{t(m.label)}</th>
                      {rows.map((r) => {
                        const isBest = rows.length > 1 && !tie && r[m.id] === best;
                        return (
                          <td key={r.id} className={`${cell} ${isBest ? 'bg-emerald-500/10' : ''}`}>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className={`font-bold tabular-nums text-zinc-50 ${i === 0 ? 'text-3xl' : 'text-xl'}`}>{r[m.id] || '–'}</span>
                              {ref && r.id !== ref.id && r[m.id] > 0 && <DiffBadge value={r[m.id]} reference={ref[m.id]} side={side} small={i > 0} />}
                              {isBest && <span className="text-sm font-semibold text-emerald-300"><span aria-hidden>★ </span>{t('Mejor')}</span>}
                            </div>
                            <div className={`mt-1.5 overflow-hidden rounded bg-zinc-800 ${i === 0 ? 'h-3' : 'h-1.5'}`} aria-hidden>
                              <div className="h-full rounded" style={{ width: `${(r[m.id] / max) * 100}%`, backgroundColor: r.color }} />
                            </div>
                            {m.id === 'critico' && <p className="mt-1 text-sm text-zinc-400">{t('sale el {pct}% de las veces', { pct: r.critPct })}</p>}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                <tr>
                  <th scope="row" className={label}>
                    {t('Los 10 golpes')}
                    <span className="mt-1 flex items-center gap-1.5 text-sm font-normal text-zinc-400"><span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-red-600" />{t('crítico')}</span>
                  </th>
                  {rows.map((r) => <td key={r.id} className={cell}><HitBars row={r} max={maxHit} /></td>)}
                </tr>

                {rows.length > 1 && group(t('Qué cambió'), different.length ? undefined : t('nada: todas usan lo mismo'))}
                {rows.length > 1 && different.map((p) => (
                  <tr key={p}>
                    <th scope="row" className={label}>{t(PART_LABELS[p][side === 'ofensiva' ? 0 : 1])}</th>
                    {rows.map((r) => {
                      const changed = ref && r.id !== ref.id && (r.partes[p] ?? '') !== (ref.partes[p] ?? '');
                      const mine = partContent(r, p, side, t, lang);
                      const theirs = ref && partContent(ref, p, side, t, lang);
                      return (
                        <td key={r.id} className={`${cell} ${changed ? 'bg-amber-500/10 text-amber-100' : r.id === ref?.id ? 'text-zinc-100' : 'text-zinc-400'}`}>
                          {content(mine, changed ? theirs : undefined)}
                          {/* Mismo nombre pero editada: si no se aclara, parece que no cambió nada */}
                          {changed && typeof mine === 'string' && mine === theirs && <span className="block text-sm text-amber-300">{t('mismo nombre, con otros datos')}</span>}
                          {!changed && r.id !== ref?.id && <span className="block text-sm">{t('igual que {letra}', { letra: ref?.letra ?? '' })}</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {equal.length > 0 && group(rows.length > 1 ? t('Igual en todas') : t('Con qué se hizo'))}
                {equal.map((p) => {
                  const c = partContent(rows[0], p, side, t, lang);
                  return (
                    <tr key={p}>
                      <th scope="row" className={`${label} py-1.5!`}>{t(PART_LABELS[p][side === 'ofensiva' ? 0 : 1])}</th>
                      <td colSpan={rows.length} className="border-l border-zinc-800 px-3 py-1.5 align-top text-zinc-300">
                        {typeof c === 'string' ? c : c.length ? c.map((i) => `${i.name} ${i.value}`).join(' · ') : t('nada')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-zinc-400">{t('Se compara el promedio de 5000 golpes con el mismo sorteo para todas, así la suerte de los críticos no cambia el resultado. Los 10 golpes son los que viste al simular.')}</p>
        </>
      )}

      <Modal open={!!restoring} onClose={() => setRestoring(null)} title={t('Volver a este build')} size="md">
        <p className="text-base text-zinc-200">
          {t('Se cargan el personaje, el arma, la armadura, la joyería, el enemigo y los poderes de "{nombre}". Reemplaza lo que tenés ahora en el Build.', { nombre: restoring?.nombre ?? '' })}
        </p>
        <p className="mt-2 text-base text-zinc-400">{t('Si no querés perder lo actual, simulalo y guardalo antes.')}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setRestoring(null)}>{t('Cancelar')}</Button>
          <Button onClick={restore}>{t('Reemplazar y volver')}</Button>
        </div>
      </Modal>
    </section>
  );
}
