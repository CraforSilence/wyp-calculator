'use client';

import { useCallback, useMemo, useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useI18n } from '@/i18n/I18nProvider';
import { PowerIcon } from '@/components/icons/PowerIcons';
import { POWER_ICONS } from '@/data/trainer/icons';
import type { Localized, PowerEffect } from '@/data/trainer';
import { SUBCLASE_MAIN_STAT } from '@/lib/engine/constants';
import {
  groupEffects, scenarioEntries, scenarioMods,
  type ActivePower, type ParsedEffect, type PowerEntry, type ScenarioGroup, type ScenarioSide,
} from '@/lib/powers';
import type { Subclase } from '@/types/character';
import type { DamageTypeName } from '@/types/weapon';

/** Lo que el usuario prendió y los niveles que cambió (lo que no está: apagado y en nivel 5) */
interface ScenarioState {
  on: Record<string, boolean>;
  lv: Record<string, number>;
}
const EMPTY: ScenarioState = { on: {}, lv: {} };
const GROUPS: ScenarioGroup[] = ['propios', 'aliados', 'debuffs', 'enemigo', 'enemigoAliados'];
const DEFAULT_LEVEL = 5;

export interface ScenarioRow {
  id: string;
  group: ScenarioGroup;
  entry: PowerEntry;
  level: number;
  on: boolean;
  /** Tiene efectos que la simulación aplica en este grupo, con tu arma y tu subclase */
  counts: boolean;
}

/**
 * Estado del Escenario de la simulación ofensiva. Es independiente del Entrenador: todo arranca apagado y
 * en nivel 5, y el usuario elige qué prender. Se muestran todos los poderes de cada grupo; los que la
 * simulación sabe aplicar van primero.
 */
export function useScenario({ side, mySub, enemySub, attackerWeaponTypes }: {
  side: ScenarioSide;
  mySub: Subclase;
  enemySub: Subclase;
  /** Tipos de daño del arma que pega: la tuya en la ofensiva, la del enemigo en la defensiva */
  attackerWeaponTypes: DamageTypeName[];
}) {
  const [state, setState] = useLocalStorage<ScenarioState>(side === 'ofensiva' ? 'regnum-sim-escenario-v2' : 'regnum-sim-escenario-def', EMPTY);
  // Los efectos de ataque se miran con el atributo y el arma del que pega
  const mainStat = SUBCLASE_MAIN_STAT[side === 'ofensiva' ? mySub : enemySub];
  const weaponTypes = attackerWeaponTypes;

  const rows = useMemo(() => {
    // Efectos sobre vos que no cambian nada: daño de un tipo que tu arma no tiene, o un atributo que no es el tuyo
    const applies = (f: ParsedEffect) => f.role !== 'attack'
      || ((f.stat !== 'typeFlat' && f.stat !== 'typePct') || (f.type !== undefined && weaponTypes.includes(f.type)))
      && ((f.stat !== 'attrFlat' && f.stat !== 'attrPct') || f.attr === mainStat);
    const out: Record<ScenarioGroup, ScenarioRow[]> = { propios: [], aliados: [], debuffs: [], enemigo: [], enemigoAliados: [] };
    for (const group of GROUPS) {
      for (const entry of scenarioEntries(group, mySub, enemySub)) {
        const id = `${group}|${entry.key}`;
        const counts = groupEffects(group, entry, side).some(applies);
        out[group].push({ id, group, entry, counts, level: state.lv[id] ?? DEFAULT_LEVEL, on: !!state.on[id] });
      }
      // Los que cambian el daño primero (en los tuyos, eso es "según tu arma"); el orden del juego se mantiene
      out[group].sort((a, b) => Number(b.counts) - Number(a.counts));
    }
    return out;
  }, [mySub, enemySub, state, weaponTypes, mainStat, side]);

  const active: ActivePower[] = useMemo(
    () => GROUPS.flatMap((g) => rows[g].filter((r) => r.on && r.counts).map((r) => ({ group: g, entry: r.entry, level: r.level }))),
    [rows],
  );
  const mods = useMemo(() => scenarioMods(active, side), [active, side]);
  // Lo que entra en la simulación (lo prendido que todavía no se aplica no cuenta)
  const onCount = active.length;
  const anyOn = useMemo(() => GROUPS.some((g) => rows[g].some((r) => r.on)), [rows]);

  const toggle = useCallback((row: ScenarioRow) => {
    setState((prev) => ({ ...prev, on: { ...prev.on, [row.id]: !row.on } }));
  }, [setState]);
  const setLevel = useCallback((row: ScenarioRow, level: number) => {
    setState((prev) => ({ ...prev, lv: { ...prev.lv, [row.id]: level } }));
  }, [setState]);
  const reset = useCallback(() => setState(EMPTY), [setState]);

  return { side, rows, active, mods, onCount, anyOn, toggle, setLevel, reset };
}

export type Scenario = ReturnType<typeof useScenario>;

const GROUP_INFO: Record<ScenarioSide, Record<ScenarioGroup, { title: string; hint: string; rest: string }>> = {
  ofensiva: {
    propios: { title: 'Tus poderes', hint: 'Todos los de tu subclase, también tus debuffs al enemigo. Primero los que cambian el daño con tu arma.', rest: 'El resto de tus poderes' },
    aliados: { title: 'Buffs de aliados', hint: 'De otras clases, los que llegan a un compañero (aura, alcance o área).', rest: 'Otros buffs de aliados' },
    debuffs: { title: 'Debuffs de aliados al enemigo', hint: 'Todos los poderes de otras clases que debilitan al otro. Los tuyos están en Tus poderes.', rest: 'Otros debuffs' },
    enemigo: { title: 'Poderes del {subclase}', hint: 'Todos los de su subclase: su defensa y lo que te baja a vos.', rest: 'El resto de sus poderes' },
    enemigoAliados: { title: 'Aliados del {subclase}', hint: 'Buffs de sus compañeros que le suben la defensa y debuffs que te ponen a vos.', rest: 'Otros poderes de sus aliados' },
  },
  defensiva: {
    propios: { title: 'Tus poderes', hint: 'Todos los de tu subclase: tu defensa y lo que le bajás al que te ataca.', rest: 'El resto de tus poderes' },
    aliados: { title: 'Buffs de aliados', hint: 'Los defensivos de otras clases que te llegan (aura, alcance o área).', rest: 'Otros buffs de aliados' },
    debuffs: { title: 'Debuffs de aliados al atacante', hint: 'Poderes de otras clases que le bajan el daño al que te pega.', rest: 'Otros debuffs' },
    enemigo: { title: 'Poderes del {subclase} que te ataca', hint: 'Todos los de su subclase: lo que sube su golpe y lo que te baja la defensa.', rest: 'El resto de sus poderes' },
    enemigoAliados: { title: 'Aliados del {subclase}', hint: 'Buffs de sus compañeros que le suben el golpe y debuffs que te bajan la defensa.', rest: 'Otros poderes de sus aliados' },
  },
};

/** Texto de un valor por nivel (o fijo) en el idioma de la app */
function valueAt(value: PowerEffect['value'], level: number, lang: keyof Localized): string {
  if (value === true) return '';
  const v = Array.isArray(value) ? value[level - 1] : value;
  if (v === undefined) return '';
  return typeof v === 'string' ? v : (v as Localized)[lang];
}

/** Sin tildes ni mayúsculas, para buscar */
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function SimEscenario({ scenario, enemySub }: { scenario: Scenario; enemySub: Subclase }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState<Record<ScenarioGroup, boolean>>({ propios: true, aliados: false, debuffs: false, enemigo: false, enemigoAliados: false });
  const [query, setQuery] = useState('');
  const { side, rows, toggle, setLevel, reset, anyOn } = scenario;
  const info = GROUP_INFO[side];
  const q = norm(query.trim());

  const effectsText = (row: ScenarioRow) => row.entry.power.efectos
    .filter((f) => f.kind !== 'contra' || row.group === 'propios' || row.group === 'enemigo')
    .map((f) => `${f.label[lang]}${valueAt(f.value, row.level, lang) ? ` ${valueAt(f.value, row.level, lang)}` : ''}`)
    .join(' · ');
  const matches = (row: ScenarioRow) => !q || norm(`${row.entry.power.nombre[lang]} ${row.entry.who} ${effectsText(row)}`).includes(q);

  const onNames = (g: ScenarioGroup) => rows[g].filter((r) => r.on)
    .map((r) => (r.counts ? r.entry.power.nombre[lang] : `${r.entry.power.nombre[lang]} (${t('no se aplica')})`));
  const parts = [
    onNames('propios').length ? t('Tus poderes: {lista}', { lista: onNames('propios').join(', ') }) : '',
    onNames('aliados').length ? t('aliados: {lista}', { lista: onNames('aliados').join(', ') }) : '',
    onNames('debuffs').length ? t(side === 'ofensiva' ? 'al enemigo: {lista}' : 'al atacante: {lista}', { lista: onNames('debuffs').join(', ') }) : '',
    onNames('enemigo').length ? t('el {subclase} usa: {lista}', { subclase: t(enemySub), lista: onNames('enemigo').join(', ') }) : '',
    onNames('enemigoAliados').length ? t('sus aliados: {lista}', { lista: onNames('enemigoAliados').join(', ') }) : '',
  ].filter(Boolean);

  const renderRow = (row: ScenarioRow) => (
    <li key={row.id} className={`flex items-center gap-3 rounded-md px-2 py-1.5 ${row.on ? 'bg-amber-500/10' : ''}`}>
      <button
        type="button"
        onClick={() => toggle(row)}
        aria-pressed={row.on}
        aria-label={`${row.on ? t('Apagar') : t('Prender')} ${row.entry.power.nombre[lang]}`}
        className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${row.on ? 'justify-end bg-amber-500' : 'justify-start bg-zinc-700'}`}
      >
        <span className="block h-5 w-5 rounded-full bg-zinc-50" />
      </button>
      {POWER_ICONS[row.entry.power.id]
        ? <PowerIcon spec={POWER_ICONS[row.entry.power.id]} className={`h-8 w-8 shrink-0 rounded ${row.counts ? '' : 'saturate-50 opacity-70'}`} />
        : <span className="h-8 w-8 shrink-0 rounded bg-zinc-800" aria-hidden />}
      <div className="min-w-0 flex-1">
        <div className="text-base font-semibold text-zinc-100">
          {row.entry.power.nombre[lang]}{' '}
          <span className="text-sm font-normal text-zinc-400">· {t(row.entry.who)} · {t(row.entry.power.tipo)}</span>
        </div>
        <div className={`text-sm ${row.counts ? 'text-zinc-300' : 'text-zinc-400'}`}>{effectsText(row) || t('Sin efectos cargados')}</div>
      </div>
      <select
        aria-label={t('Nivel de {poder}', { poder: row.entry.power.nombre[lang] })}
        value={row.level}
        onChange={(e) => setLevel(row, Number(e.target.value))}
        className="shrink-0 rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 text-sm text-zinc-100"
      >
        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{t('Nv {n}', { n })}</option>)}
      </select>
    </li>
  );

  return (
    <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-64">
          <span className="sr-only">{t('Buscar poder')}</span>
          <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
            <circle cx="11" cy="11" r="7" /><path strokeLinecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Buscar poder, clase o efecto (ej.: protección, Brujo, aturde)')}
            className="w-full rounded-md border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-base text-zinc-100 placeholder:text-zinc-500"
          />
        </label>
        {anyOn && (
          <button type="button" onClick={reset} className="shrink-0 cursor-pointer text-sm text-red-400 hover:text-red-200">
            {t('Apagar todos')}
          </button>
        )}
      </div>

      <p className="rounded-md border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm leading-relaxed text-zinc-200">
        {parts.length ? `${parts.join(' · ')}.` : t('Nada prendido: la simulación va sin poderes.')}
      </p>

      {GROUPS.map((g) => {
        const list = rows[g].filter(matches);
        const count = rows[g].filter((r) => r.on).length;
        const isOpen = q ? list.length > 0 : open[g];
        const main = list.filter((r) => r.counts);
        const rest = list.filter((r) => !r.counts);
        return (
          <div key={g} className={`overflow-hidden rounded-lg border ${count ? 'border-amber-700/50' : 'border-zinc-800'}`}>
            <button
              type="button"
              onClick={() => setOpen((o) => ({ ...o, [g]: !o[g] }))}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left hover:bg-zinc-800/50"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold text-zinc-100">
                  {t(info[g].title, { subclase: t(enemySub) })}
                  <span className="ml-2 text-sm font-normal text-zinc-400">{q ? t('{n} encontrados', { n: list.length }) : rows[g].length}</span>
                </span>
                <span className="block text-sm text-zinc-400">{t(info[g].hint)}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm font-semibold ${count ? 'bg-amber-400 text-zinc-900' : 'bg-zinc-800 text-zinc-400'}`}>
                {count ? t('{n} activos', { n: count }) : t('ninguno')}
              </span>
              <svg className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {isOpen && (
              <div className="max-h-[32rem] overflow-y-auto border-t border-zinc-800 p-2">
                {list.length === 0 && <p className="px-2 py-1.5 text-sm text-zinc-400">{t('No hay poderes que coincidan.')}</p>}
                {main.length > 0 && <ul className="space-y-1">{main.map(renderRow)}</ul>}
                {rest.length > 0 && (
                  <>
                    <p className="mt-3 border-t border-zinc-800 px-2 pb-1 pt-3 text-sm font-semibold text-zinc-400">
                      {t(info[g].rest)} <span className="font-normal">· {t('todavía no se aplican en la simulación (golpes de poderes, hechizos, barreras…)')}</span>
                    </p>
                    <ul className="space-y-1">{rest.map(renderRow)}</ul>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
      <p className="text-sm text-zinc-500">{t('El "Bonus de daño del arma" de los poderes todavía no está medido en el juego: su efecto es estimado.')}</p>
    </div>
  );
}
