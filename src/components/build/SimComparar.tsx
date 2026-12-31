'use client';

import { Button } from '@/components/ui/Button';
import { SubclassIcon } from '@/components/icons/CharacterIcons';
import { JEWELRY_BONUS_LABELS } from '@/lib/engine/constants';
import { ATTR_LABELS } from '@/lib/character';
import { MAX_SAVED, changedParts, diffPct, type SimPart, type SimSide, type SimSnapshot } from '@/lib/simCompare';
import type { useSavedSims } from '@/hooks/useSavedSims';
import type { JewelryBonusType } from '@/types/jewelry';
import { useI18n } from '@/i18n/I18nProvider';
import { TextButton } from './SimShared';

const PART_LABELS: Record<SimSide, Record<SimPart, string>> = {
  ofensiva: {
    subclase: 'Tu subclase', arma: 'Tu arma', flechas: 'Tus flechas', atributos: 'Tus atributos', joyeria: 'Tu joyería', armadura: 'Su armadura',
    enemigo: 'El enemigo', atributoEnemigo: 'Su atributo', joyeriaEnemiga: 'Su joyería', poderes: 'Poderes y buffs',
  },
  defensiva: {
    subclase: 'Tu subclase', arma: 'Su arma', flechas: 'Sus flechas', atributos: 'Tus atributos', joyeria: 'Tu joyería', armadura: 'Tu armadura',
    enemigo: 'El enemigo', atributoEnemigo: 'Su atributo', joyeriaEnemiga: 'Su joyería', poderes: 'Poderes y buffs',
  },
};

/** "+12%" en verde o rojo: hacer más daño es bueno, recibir más es malo. */
export function DiffBadge({ value, reference, side }: { value: number; reference: number; side: SimSide }) {
  const { t } = useI18n();
  const pct = diffPct(value, reference);
  if (pct === null) return null;
  // Menos de medio punto es ruido del sorteo
  const same = Math.abs(pct) < 0.5;
  const good = side === 'ofensiva' ? pct > 0 : pct < 0;
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-base font-semibold tabular-nums ${
      same ? 'border-zinc-700 bg-zinc-800 text-zinc-300' : good ? 'border-emerald-700/60 bg-emerald-500/10 text-emerald-300' : 'border-red-800/60 bg-red-500/10 text-red-300'
    }`}
    >
      {same ? t('Igual') : `${pct > 0 ? '+' : ''}${pct}%`}
    </span>
  );
}

/** Guardar la última simulación y verla contra las guardadas. */
export function SimComparar({ side, sims, current, stale, defaultName }: {
  side: SimSide;
  sims: ReturnType<typeof useSavedSims>;
  /** La última simulación. null si no hay o es de antes de que se pudiera guardar. */
  current: SimSnapshot | null;
  stale: boolean;
  defaultName: string;
}) {
  const { t, lang } = useI18n();
  const { saved, reference, full, save, rename, remove, setReference } = sims;
  const unsaved = current && !saved.some((s) => s.id === current.id) ? current : null;
  if (!saved.length && !unsaved) return null;

  const rows = [...saved, ...(unsaved ? [{ ...unsaved, nombre: '' }] : [])];
  const max = Math.max(...rows.map((r) => r.promedio), 1);
  const bonuses = (list: SimSnapshot['joyeria']) => Object.entries(list)
    .map(([k, v]) => `${t(JEWELRY_BONUS_LABELS[k as JewelryBonusType])} +${v}`).join(', ');

  const details = (r: SimSnapshot) => {
    const lines: [string, string][] = [
      [t('Pega'), `${t(r.atacante)} · ${r.arma}${r.flechas ? ` + ${r.flechas}` : ''} · ${t(ATTR_LABELS[r.atributo.stat])} ${r.atributo.valor}`],
      [t('Recibe'), `${t(r.defensor)} · ${r.armadura || t('sin armadura')}`],
      [t('Tu joyería'), bonuses(r.joyeria) || t('ninguna')],
      [t('Su joyería'), bonuses(r.joyeriaEnemiga) || t('ninguna')],
      [t('Poderes y buffs'), r.poderes.map((p) => `${p[lang]} (${t('Nv {n}', { n: p.nivel })})`).join(', ') || t('ninguno')],
    ];
    return (
      <details className="group mt-2">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-sm text-amber-300">
          {t('Con qué se hizo y sus 10 golpes')} <span aria-hidden className="transition-transform group-open:rotate-180">▾</span>
        </summary>
        <dl className="mt-2 grid gap-x-4 gap-y-1 text-base sm:grid-cols-[auto_minmax(0,1fr)]">
          {lines.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-zinc-400">{k}</dt>
              <dd className="mb-1 text-zinc-200 sm:mb-0">{v}</dd>
            </div>
          ))}
          <dt className="text-zinc-400">{t('Los 10 golpes')}</dt>
          <dd className="flex flex-wrap gap-1">
            {r.golpes.map((g, i) => (
              <span key={i} title={g.c ? t('crítico') : undefined} className={`rounded px-1.5 text-sm tabular-nums ${g.c ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-200'}`}>
                {g.d}{g.c && <span className="sr-only"> {t('crítico')}</span>}
              </span>
            ))}
          </dd>
        </dl>
      </details>
    );
  };

  return (
    <section id="sim-comparar" className="scroll-mt-20 rounded-lg border border-zinc-800 bg-zinc-900 p-4" aria-label={t('Comparar simulaciones')}>
      <h3 className="text-lg font-semibold text-zinc-100">{t('Comparar simulaciones')}</h3>
      <p className="mt-1 text-base text-zinc-300">
        {!saved.length
          ? t('Guardá esta simulación, cambiá algo del Build o del enemigo y volvé a simular: acá vas a ver cuál conviene.')
          : saved.length === 1 && !unsaved
            ? t('Guardada. Ahora cambiá algo (otra arma, otra joya, otro set) y volvé a simular para ver la diferencia.')
            : side === 'ofensiva'
              ? t('Más daño es mejor. Para saber cuánto aporta algo, cambiá una sola cosa por vez.')
              : t('Menos daño es mejor. Para saber cuánto aporta algo, cambiá una sola cosa por vez.')}
      </p>

      {saved.length > 0 && (
        <ul className="mt-3 space-y-3">
          {rows.map((r) => {
            const isRef = r.id === reference?.id;
            const isUnsaved = r.id === unsaved?.id;
            const changed = reference && !isRef ? changedParts(reference, r) : [];
            return (
              <li key={r.id} data-testid="sim-guardada" className={`rounded-lg border p-3 ${isUnsaved ? 'border-dashed border-amber-600/60' : isRef ? 'border-zinc-600' : 'border-zinc-800'}`}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <SubclassIcon subclase={side === 'ofensiva' ? r.atacante : r.defensor} className="h-7 w-7 shrink-0" />
                  {isUnsaved ? (
                    <span className="min-w-0 flex-1 basis-48 font-semibold text-amber-300">{stale ? t('Última simulación (antes de tus cambios)') : t('Última simulación, sin guardar')}</span>
                  ) : (
                    <input
                      value={r.nombre}
                      onChange={(e) => rename(r.id, e.target.value)}
                      onBlur={() => { if (!r.nombre.trim()) rename(r.id, t('Simulación sin nombre')); }}
                      maxLength={80}
                      aria-label={t('Nombre de la simulación')}
                      className="min-w-0 flex-1 basis-48 rounded border border-transparent bg-transparent px-1.5 py-1 text-base font-semibold text-zinc-100 hover:border-zinc-700 focus:border-amber-500 focus:outline-none"
                    />
                  )}
                  {isRef
                    ? <span className="rounded-full border border-zinc-600 bg-zinc-800 px-2.5 py-0.5 text-sm text-zinc-200">{t('Referencia')}</span>
                    : reference && <DiffBadge value={r.promedio} reference={reference.promedio} side={side} />}
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-zinc-800" aria-hidden>
                  <div className={`h-full rounded-full ${isRef ? 'bg-zinc-500' : 'bg-amber-600'}`} style={{ width: `${(r.promedio / max) * 100}%` }} />
                </div>
                <p className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-base text-zinc-300">
                  <span><strong className="text-xl text-zinc-50 tabular-nums">{r.promedio}</strong> {t('por golpe')}</span>
                  <span><strong className="text-zinc-100 tabular-nums">{r.dps}</strong> {t('por segundo')}</span>
                  <span>{t('Normal')} <strong className="text-zinc-100 tabular-nums">{r.normal || '–'}</strong></span>
                  <span>{t('Crítico')} <strong className="text-zinc-100 tabular-nums">{r.critico || '–'}</strong> <span className="text-zinc-400">({r.critPct}%)</span></span>
                </p>
                {reference && !isRef && (
                  <p className="mt-1 text-base text-zinc-300">
                    {changed.length
                      ? <>{t('Cambió:')} <span className="text-zinc-100">{changed.map((p) => t(PART_LABELS[side][p])).join(', ')}</span></>
                      : t('Todo igual que la referencia.')}
                  </p>
                )}
                {details(r)}
                {!isUnsaved && (
                  <div className="mt-1 flex flex-wrap justify-end gap-1">
                    {!isRef && <TextButton onClick={() => setReference(r.id)}>{t('Usar como referencia')}</TextButton>}
                    <TextButton danger onClick={() => remove(r.id)}>{t('Eliminar')}</TextButton>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {unsaved && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button onClick={() => save(unsaved, defaultName)} disabled={full}>{t('Guardar para comparar')}</Button>
          {full && <p className="text-base text-amber-300">{t('Ya tenés {n} guardadas: borrá una para guardar esta.', { n: MAX_SAVED })}</p>}
        </div>
      )}
      {saved.length > 0 && (
        <p className="mt-3 text-sm text-zinc-400">{t('Se compara el promedio de 5000 golpes con el mismo sorteo para todas, así la suerte de los críticos no cambia el resultado. Puede variar un poco de los 10 golpes de abajo.')}</p>
      )}
    </section>
  );
}
