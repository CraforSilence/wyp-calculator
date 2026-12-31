'use client';

import { Button } from '@/components/ui/Button';
import { SubclassIcon } from '@/components/icons/CharacterIcons';
import { ALL_DAMAGE_TYPES, ARMOR_CLASSES, MAGICAL_DAMAGE_TYPES, PHYSICAL_DAMAGE_TYPES } from '@/lib/engine/constants';
import { calcTotalProtection, filterArmorForSubclase } from '@/lib/engine/armor';
import { buildEffectiveArmorSet } from '@/lib/engine/simulation';
import type { SimSnapshot } from '@/lib/simCompare';
import { EnemyJewelryEditor } from './EnemyJewelryEditor';
import { GuideStep, type GuideStatus } from './GuideStep';
import { SimEscenario, type Scenario } from './SimEscenario';
import type { ArmorPiece, ArmorSet, ArmorSlot } from '@/types/armor';
import type { JewelrySet } from '@/types/jewelry';
import type { Subclase } from '@/types/character';
import type { SimulationResult } from '@/types/simulation';
import type { WeaponCalcResult } from '@/types/weapon';
import { useT } from '@/i18n/I18nProvider';

export const EMPTY_ARMOR: ArmorSet = {
  pieces: {},
  bonusArmaduraPct: 0,
  generalResistance: { fisico: 0, magico: 0 },
  typeResistance: {},
  barrierPoints: {},
  meleeDmgReductionPct: 0,
  rangedDmgReductionPct: 0,
};

export const EMPTY_JEWELRY: JewelrySet = {
  anillo1: { slot: 'anillo1', bonuses: [] },
  anillo2: { slot: 'anillo2', bonuses: [] },
  amuleto: { slot: 'amuleto', bonuses: [] },
};

export function makeEmptyPiece(slot: ArmorSlot): ArmorPiece {
  const protectionFactors: Record<string, string> = {};
  for (const dt of ALL_DAMAGE_TYPES) protectionFactors[dt] = 'Normal';
  return { slot, pba: 0, bcmt: 0, protectionFactors, bonusProteccionPct: {}, bonuses: [], upgrades: [] };
}

/** Con qué se hizo una simulación, para titularla bien y avisar si después se cambió algo. */
export interface SimMeta {
  firma: string;
  subclase: Subclase;
  arma: string;
  /** Lo que se guarda para comparar. Falta en los resultados de antes de que existiera. */
  foto?: SimSnapshot;
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Lleva al resultado una vez que React lo dibujó. */
export const showResult = () => requestAnimationFrame(() => scrollToId('sim-resultado'));

export function TextButton({ onClick, danger, children }: { onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 cursor-pointer rounded px-2 py-1 text-sm transition-colors ${
        danger ? 'text-red-400 hover:bg-red-400/10 hover:text-red-200' : 'text-amber-300 hover:bg-amber-400/10'
      }`}
    >
      {children}
    </button>
  );
}

function Stat({ label, value, className = 'text-zinc-100' }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className="rounded-md bg-zinc-800/60 px-3 py-2">
      <div className="text-sm text-zinc-400">{label}</div>
      <div className={`font-semibold tabular-nums ${className}`}>{value}</div>
    </div>
  );
}

/** Los números del arma que pega y, si hay poderes prendidos, cómo quedan con ellos. */
export function WeaponSummary({ calc, powerCalc, enemy = false }: { calc: WeaponCalcResult; powerCalc?: WeaponCalcResult | null; enemy?: boolean }) {
  const t = useT();
  const accent = enemy ? 'text-red-300' : 'text-amber-300';
  return (
    <>
      <div className="grid grid-cols-2 gap-2 text-base sm:grid-cols-4">
        <Stat label={t('Daño por golpe')} value={`${calc.danoMin} – ${calc.danoMax}`} />
        <Stat label={t('Daño por segundo (DPS)')} value={calc.dpsEfectivo} className={accent} />
        <Stat label={t('Chance de crítico')} value={`${calc.critTotalPct}%`} />
        <Stat label={t('Un golpe cada')} value={`${calc.velEfectiva} s`} />
      </div>
      {powerCalc && (
        <p className="mt-3 text-base text-zinc-300">
          {t('Con los poderes del Escenario:')}{' '}
          <span className={`font-semibold ${accent}`}>{powerCalc.danoMin} – {powerCalc.danoMax}</span>
          {' · '}{t('DPS')} <span className={`font-semibold ${accent}`}>{powerCalc.dpsEfectivo}</span>
          {' · '}{t('Crit')} {powerCalc.critTotalPct}%
          {' · '}{powerCalc.velEfectiva} s
        </p>
      )}
    </>
  );
}

export function loadedPieces(armor: ArmorSet, subclase: Subclase): number {
  return Object.values(filterArmorForSubclase(armor, subclase).pieces).filter((p) => p && p.pba > 0).length;
}

/** Cuánto protege una armadura, con los mismos cálculos que la simulación. */
export function ArmorSummary({ armor, subclase }: { armor: ArmorSet; subclase: Subclase }) {
  const t = useT();
  const { perType } = calcTotalProtection(buildEffectiveArmorSet(filterArmorForSubclase(armor, subclase)), ARMOR_CLASSES[subclase]);
  const avg = (types: readonly string[]) => Math.round(types.reduce((s, dt) => s + (perType[dt] || 0), 0) / types.length);
  return (
    <div className="grid grid-cols-2 gap-2 text-base sm:grid-cols-4">
      <Stat label={t('Piezas')} value={loadedPieces(armor, subclase)} />
      <Stat label={t('Clase de Armadura')} value={ARMOR_CLASSES[subclase]} />
      <Stat label={t('Protección física')} value={avg(PHYSICAL_DAMAGE_TYPES)} className="text-orange-400" />
      <Stat label={t('Protección mágica')} value={avg(MAGICAL_DAMAGE_TYPES)} className="text-blue-400" />
    </div>
  );
}

/** Los dos puntos opcionales, iguales en las dos simulaciones: joyería del enemigo y poderes. */
export function OptionalSteps({ first, jewelry, onJewelry, jewelryHint, scenario, scenarioHint, enemySub }: {
  first: number;
  jewelry: JewelrySet;
  onJewelry: (jewelry: JewelrySet) => void;
  jewelryHint: string;
  scenario: Scenario;
  scenarioHint: string;
  enemySub: Subclase;
}) {
  const t = useT();
  const bonusCount = Object.values(jewelry).reduce((s, p) => s + p.bonuses.length, 0);
  return (
    <>
      <div className="pt-2">
        <h3 className="text-base font-semibold text-zinc-100">{t('¿Querés más detalle?')}</h3>
        <p className="text-base text-zinc-400">{t('No hace falta para simular. Sumalo si querés acercarte más a un combate real.')}</p>
      </div>
      <GuideStep
        id="sim-joyeria"
        n={first}
        title={t('Joyería del enemigo')}
        hint={jewelryHint}
        status={bonusCount ? 'done' : 'optional'}
        statusText={bonusCount ? t('{n} bonus', { n: bonusCount }) : undefined}
        action={bonusCount > 0 && <TextButton danger onClick={() => onJewelry(EMPTY_JEWELRY)}>{t('Limpiar')}</TextButton>}
        collapsible
        defaultOpen={false}
      >
        <EnemyJewelryEditor jewelry={jewelry} onUpdate={onJewelry} />
      </GuideStep>
      <GuideStep
        id="sim-escenario"
        n={first + 1}
        title={t('Escenario: poderes y buffs')}
        hint={scenarioHint}
        status={scenario.onCount ? 'done' : 'optional'}
        statusText={scenario.onCount ? t('{n} activos', { n: scenario.onCount }) : undefined}
        collapsible
        defaultOpen={false}
      >
        <SimEscenario scenario={scenario} enemySub={enemySub} />
      </GuideStep>
    </>
  );
}

interface Fighter {
  subclase: Subclase;
  who: string;
  detail: string;
}

/** Panel fijo de la Simulación: quién le pega a quién, qué falta y el botón para simular. */
export function SimPanel({ attacker, defender, steps, next, ready, button, onSimulate, result, stale, comparison }: {
  attacker: Fighter;
  defender: Fighter;
  steps: { id: string; label: string; status: GuideStatus }[];
  /** Qué conviene hacer ahora. */
  next: string;
  ready: boolean;
  button: string;
  onSimulate: () => void;
  result: SimulationResult | null;
  stale: boolean;
  /** Diferencia de la última simulación con la de referencia. */
  comparison?: React.ReactNode;
}) {
  const t = useT();
  const fighter = (f: Fighter) => (
    <div className="flex items-center gap-3">
      <SubclassIcon subclase={f.subclase} className="h-9 w-9 shrink-0" />
      <div className="min-w-0">
        <p className="font-semibold text-zinc-100 first-letter:uppercase">{f.who}</p>
        <p className="text-sm text-zinc-300">{f.detail}</p>
      </div>
    </div>
  );
  return (
    <div className="space-y-4 rounded-lg border border-amber-700/40 bg-zinc-900 p-4 shadow-lg shadow-black/30">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">{t('Tu combate')}</h3>
      <div>
        {fighter(attacker)}
        <p className="my-1 pl-12 text-sm text-zinc-400"><span aria-hidden>↓ </span>{t('le pega a')}</p>
        {fighter(defender)}
      </div>

      <ul className="border-t border-zinc-800 pt-3 text-base">
        {steps.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => scrollToId(s.id)} className="flex w-full cursor-pointer items-baseline gap-2 rounded px-1 py-1 text-left hover:bg-zinc-800">
              <span aria-hidden className={`w-4 text-center ${s.status === 'done' ? 'text-emerald-400' : s.status === 'todo' ? 'text-amber-300' : 'text-zinc-400'}`}>
                {s.status === 'done' ? '✓' : s.status === 'todo' ? '!' : '○'}
              </span>
              <span className={s.status === 'optional' ? 'text-zinc-400' : 'text-zinc-100'}>{s.label}</span>
              {s.status === 'todo' && <span className="ml-auto text-sm text-amber-300">{t('Falta')}</span>}
              {s.status === 'optional' && <span className="ml-auto text-sm text-zinc-400">{t('Opcional')}</span>}
            </button>
          </li>
        ))}
      </ul>

      <div className="space-y-2 border-t border-zinc-800 pt-3">
        <p className="text-base text-zinc-200" aria-live="polite">{next}</p>
        <Button size="lg" onClick={onSimulate} disabled={!ready} className="w-full">{button}</Button>
        <p className="text-sm text-zinc-400">{t('Los golpes y los críticos salen al azar: cada vez da un poco distinto.')}</p>
      </div>

      {result && (
        <div className="border-t border-zinc-800 pt-3">
          <p className="text-sm text-zinc-400">{stale ? t('Resultado anterior') : t('Resultado')}</p>
          <p className="text-base text-zinc-200">
            <span className={`text-3xl font-bold tabular-nums ${stale ? 'text-zinc-400' : 'text-amber-300'}`}>{result.averageDamage}</span>{' '}
            {t('por golpe en promedio')}
          </p>
          {comparison}
          <TextButton onClick={() => scrollToId('sim-resultado')}>{t('Ver el resultado completo ↓')}</TextButton>
        </div>
      )}
    </div>
  );
}

/** Una línea en el panel: cuánto cambió contra la referencia, sin tener que bajar. */
export function PanelComparison({ name, children }: { name: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <p className="my-1 flex flex-wrap items-center gap-2 text-base text-zinc-300">
      {children} <span className="min-w-0">{t('contra "{nombre}"', { nombre: name })}</span>
    </p>
  );
}

/** Aviso cuando falta algo de otro paso, con el botón para ir a cargarlo. */
export function MissingStep({ text, why, button, onClick }: { text: string; why: string; button: string; onClick?: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-amber-600/50 bg-amber-500/5 px-4 py-4">
      <div className="min-w-60 flex-1">
        <p className="text-base font-semibold text-amber-300">{text}</p>
        <p className="text-base text-zinc-200">{why}</p>
      </div>
      {onClick && <Button onClick={onClick}>{button}</Button>}
    </div>
  );
}

/** Aviso dentro de un punto, con el botón que lleva a arreglarlo. */
export function Warning({ text, button, onClick }: { text: string; button: string; onClick?: () => void }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border border-amber-600/40 bg-amber-500/10 px-3 py-2 text-base text-amber-200">
      <span className="min-w-60 flex-1">{text}</span>
      {onClick && <Button size="sm" variant="secondary" onClick={onClick}>{button}</Button>}
    </div>
  );
}

/** Total con el Escenario contra los mismos golpes sin poderes */
export function ScenarioComparison({ result, base, defensive = false }: { result: SimulationResult; base: SimulationResult; defensive?: boolean }) {
  const t = useT();
  const pct = base.totalDamage > 0 ? Math.round((result.totalDamage / base.totalDamage - 1) * 100) : 0;
  // En la defensiva, recibir más daño es malo
  const good = defensive ? pct <= 0 : pct >= 0;
  return (
    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 rounded-lg border border-amber-700/40 bg-amber-500/5 px-4 py-2.5 text-base">
      <span className="text-zinc-300">{t('Con el Escenario:')} <span className="font-bold text-amber-300">{result.totalDamage}</span> <span className="text-sm text-zinc-400">({t('prom.')} {result.averageDamage})</span></span>
      <span className="text-zinc-300">{t('Sin poderes:')} <span className="font-semibold text-zinc-100">{base.totalDamage}</span> <span className="text-sm text-zinc-400">({t('prom.')} {base.averageDamage})</span></span>
      {base.totalDamage > 0 && <span className={`font-semibold ${good ? 'text-emerald-400' : 'text-red-400'}`}>{pct >= 0 ? '+' : ''}{pct}%</span>}
      <span className="w-full text-sm text-zinc-400">{t('Mismo sorteo de golpes con y sin poderes. Si un poder cambia la chance de crítico, puede cambiar qué golpes salen críticos.')}</span>
    </div>
  );
}

/** Marco del resultado: título, aviso si quedó viejo y el contenido. */
export function ResultSection({ title, stale, onSimulate, children }: { title: string; stale: boolean; onSimulate?: () => void; children: React.ReactNode }) {
  const t = useT();
  return (
    <section id="sim-resultado" className="scroll-mt-20 space-y-3 border-t border-zinc-800 pt-5">
      <h3 className="text-xl font-semibold text-amber-300">{title}</h3>
      {stale && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-600/50 bg-amber-500/10 px-4 py-2.5 text-base text-amber-200">
          <span className="min-w-60 flex-1">{t('Cambiaste algo después de esta simulación: estos números son de antes.')}</span>
          {onSimulate && <Button size="sm" onClick={onSimulate}>{t('Volver a simular')}</Button>}
        </div>
      )}
      {children}
    </section>
  );
}
