'use client';

import { Fragment, useState } from 'react';
import { Card } from '@/components/ui/Card';
import type { TFunction } from '@/i18n/I18nProvider';
import { UPGRADE_LINES, formatHms, type Price, type UpgradeBreakdown, type UpgradeStep } from '@/data/upgrades';
import { ItemIcon } from './ItemIcon';
import { computeBreakdown } from '@/data/breakdown';

const num = (n: number) => n.toLocaleString('es-AR');
const Qty = ({ n }: { n: number }) => <b className="tabular-nums text-amber-200">{num(n)}</b>;
const Plus = () => <span className="px-0.5 font-bold text-amber-500/80">+</span>;
// Encabezado de cada paso del cálculo, con su número en un círculo
const StepTitle = ({ n, children }: { n: number; children: React.ReactNode }) => (
  <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-sky-300">
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-900/60 text-xs text-sky-100">{n}</span>
    {children}
  </h4>
);

function PriceTag({ price, t }: { price: Price; t: TFunction }) {
  const parts: React.ReactNode[] = [];
  if (price.gold) parts.push(<span key="g" className="text-yellow-300">{num(price.gold)} <span className="text-xs text-yellow-300/70">{t('oro')}</span></span>);
  if (price.wmc) parts.push(<span key="w" className="text-sky-200">{num(price.wmc)} <span className="text-xs text-sky-300/70">{t('M. Warmaster')}</span></span>);
  if (parts.length === 0) return <span className="text-zinc-400">0</span>;
  return <span className="inline-flex flex-wrap items-baseline gap-x-1.5">{parts.map((p, i) => <Fragment key={i}>{i > 0 && <span className="text-zinc-500">+</span>}{p}</Fragment>)}</span>;
}

// Flecha de "pasa a": en ámbar y gruesa para que se vea el sentido de cada paso
const Arrow = ({ className = 'h-5 w-5 text-amber-400' }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={`shrink-0 drop-shadow ${className}`} aria-hidden>
    <path d="M7.3 4.3a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4-1.4L11.6 10 7.3 5.7a1 1 0 0 1 0-1.4z" />
  </svg>
);

export function Upgrades({ t }: { t: TFunction }) {
  const [lineId, setLineId] = useState(UPGRADE_LINES[0].id);
  const line = UPGRADE_LINES.find((l) => l.id === lineId)!;
  const withData = new Set(line.steps.flatMap((s) => [s.from, s.to]));

  return (
    <>
      <Card>
        <p className="text-base text-zinc-200">
          {t('Una mejora pasa un arma o una armadura al material siguiente sin perder el ítem. Cada salto es una receta aparte, y cuanto más alto el material, más nivel de crafting pide y menos probabilidad de éxito tiene.')}
        </p>
      </Card>

      {UPGRADE_LINES.length > 1 && (
        <nav className="inline-flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5" aria-label={t('Material')}>
          {UPGRADE_LINES.map((l) => (
            <button
              key={l.id}
              onClick={() => setLineId(l.id)}
              aria-pressed={l.id === lineId}
              className={`px-3.5 py-1.5 rounded text-base font-medium transition-colors cursor-pointer ${
                l.id === lineId ? 'bg-amber-900/30 text-amber-300' : 'text-zinc-300 hover:text-zinc-100'
              }`}
            >
              {t(l.label)}
            </button>
          ))}
        </nav>
      )}

      <Card title={t(line.label)}>
        <div className="flex flex-wrap items-center gap-1.5">
          {line.tiers.map((tier, i) => (
            <Fragment key={tier}>
              {i > 0 && <Arrow />}
              <span
                className={`rounded border px-2.5 py-1 text-base font-medium ${
                  i === line.tiers.length - 1 ? 'border-cyan-700/60 bg-cyan-950/40 text-cyan-200'
                    : withData.has(tier) ? 'border-zinc-600 bg-zinc-800 text-zinc-100' : 'border-dashed border-zinc-700 text-zinc-400'
                }`}
              >
                {t(tier)}
              </span>
            </Fragment>
          ))}
        </div>
        {line.tiers.some((tier) => !withData.has(tier)) && (
          <p className="mt-2 text-sm text-zinc-400">{t('Con borde punteado: mejora que todavía no cargamos.')}</p>
        )}
      </Card>

      {line.steps.map((step) => (
        <StepCard key={step.to} step={step} t={t} />
      ))}

    </>
  );
}

function StepCard({ step, t }: { step: UpgradeStep; t: TFunction }) {
  const row = 'flex justify-between gap-3 text-sm';
  return (
    <Card className={step.shared ? 'border-cyan-900/60' : ''}>
      <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold text-zinc-300">
        {t(step.from)} <Arrow className={`h-6 w-6 ${step.shared ? 'text-cyan-400' : 'text-amber-400'}`} /> <span className={step.shared ? 'text-cyan-200' : 'text-amber-200'}>{t(step.to)}</span>
      </h3>
      {step.shared && (
        <p className="mt-1 text-sm text-cyan-300/80">{t('El salto final a Xymerald es igual para metales, maderas y telas.')}</p>
      )}

      <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {step.craftingLevel !== undefined && <Fact label={t('Nivel de crafting')} value={step.craftingLevel} tone="text-amber-200" />}
        <Fact label={t('Probabilidad de éxito')} value={`${step.success}%`} tone={step.success >= 90 ? 'text-emerald-300' : step.success >= 80 ? 'text-lime-300' : 'text-orange-300'} />
        {step.seconds !== undefined && <Fact label={t('Tiempo')} value={formatHms(step.seconds)} tone="text-sky-200" />}
        {step.exp !== undefined && <Fact label={t('Experiencia')} value={step.exp} tone="text-violet-200" />}
      </dl>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <div className="text-sm text-zinc-400">{t('Ítems necesarios')}</div>
          <ul className="mt-1 space-y-0.5">
            {(step.items ?? step.breakdown?.final ?? []).map((it) => (
              <li key={it.name} className={row}>
                <span className="inline-flex items-center gap-1.5 text-zinc-200"><ItemIcon name={it.name} />{t(it.name)}</span>
                <span className="tabular-nums font-semibold text-amber-200">×{it.qty}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="text-sm text-zinc-400">{t('Costo')}</div>
          <div className="mt-1 text-base font-semibold tabular-nums"><PriceTag price={step.cost} t={t} /></div>
        </div>
      </div>

      {(() => {
        // Desglose calculado con las recetas; los Ámbares y el set completo salen de los datos cargados
        const auto = computeBreakdown(step);
        return auto && <Breakdown b={{ ...auto, booster: step.breakdown?.booster, set: step.breakdown?.set }} step={step} t={t} />;
      })()}
    </Card>
  );
}

function Breakdown({ b, step, t }: { b: UpgradeBreakdown; step: UpgradeStep; t: TFunction }) {
  const row = 'flex justify-between gap-3 text-sm';
  return (
    <details className="group mt-3 rounded border border-zinc-800 bg-zinc-950/40">
      <summary className="flex cursor-pointer select-none items-center justify-between px-2.5 py-1.5 text-sm font-medium text-amber-300 hover:text-amber-300 [&::-webkit-details-marker]:hidden">
        {t('Ver cálculo completo')}
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden>
          <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" />
        </svg>
      </summary>

      <div className="space-y-3 border-t border-zinc-800 px-2.5 py-2.5">
        <section>
          <StepTitle n={1}>{t('Juntá los materiales')}</StepTitle>
          <ul className="mt-1 space-y-0.5">
            {b.raw.map((r) => (
              <li key={r.name} className={row}>
                <span className="inline-flex items-center gap-1.5 text-zinc-200"><ItemIcon name={r.name} />{t(r.name)}</span>
                <span className="tabular-nums font-semibold text-amber-200">×{num(r.qty)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <StepTitle n={2}>{t('Crafteá los intermedios')}</StepTitle>
          <ol className="mt-1 space-y-1.5">
            {b.stages.map((s) => (
              <li key={s.output} className="rounded border border-zinc-800 border-l-2 border-l-amber-600/60 bg-zinc-900/40 px-2.5 py-1.5 text-sm">
                <div className="flex flex-wrap items-center gap-1 text-zinc-200">
                  {s.inputs.map((inp, i) => (
                    <Fragment key={inp.name}>
                      {i > 0 && <Plus />}
                      <span className="inline-flex items-center gap-1"><Qty n={inp.qty} /> <ItemIcon name={inp.name} />{t(inp.name)}</span>
                    </Fragment>
                  ))}
                  <Arrow className="mx-0.5 h-5 w-5 text-amber-400" />
                  <span className="inline-flex items-center gap-1 rounded bg-amber-900/25 px-1.5 py-0.5 font-semibold text-amber-100"><Qty n={s.qty} /> <ItemIcon name={s.output} />{t(s.output)}</span>
                </div>
                <div className="mt-0.5 flex flex-wrap gap-x-3 text-zinc-400">
                  <span>{t('Costo')}: <PriceTag price={s.unitCost} t={t} /> {t('c/u')}</span>
                  <span>{t('Éxito')}: <span className={s.success >= 90 ? 'text-emerald-300' : s.success >= 80 ? 'text-lime-300' : 'text-orange-300'}>{s.success}%</span></span>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <StepTitle n={3}>{t('Mejorá la pieza')}</StepTitle>
          <p className="mt-1 flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-zinc-200">
            {(step.items ?? b.final ?? []).map((it, i) => <span key={it.name} className="inline-flex items-center gap-1">{i > 0 && <Plus />}<Qty n={it.qty} /> <ItemIcon name={it.name} />{t(it.name)}</span>)}
            <Arrow className={`mx-0.5 h-5 w-5 ${step.shared ? 'text-cyan-400' : 'text-amber-400'}`} />
            <span className={`rounded px-1.5 py-0.5 font-semibold ${step.shared ? 'bg-cyan-900/30 text-cyan-200' : 'bg-amber-900/25 text-amber-100'}`}>{t(step.to)}</span>
          </p>
        </section>

        <div className="rounded border border-amber-700/50 bg-amber-900/15 px-3 py-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-base font-bold text-amber-200">{t('Total por pieza')}</span>
            <span className="text-lg font-bold tabular-nums"><PriceTag price={b.total} t={t} /></span>
          </div>
          <p className="mt-1 text-xs text-zinc-400">{t('Sin contar los intentos fallidos.')}</p>
        </div>

        {b.booster && (
          <p className="text-sm text-zinc-300">
            {t('Para asegurar la mejora al 100% hace falta {n} × {item}', { n: b.booster.qty, item: t(b.booster.name) })}{' '}
            (<PriceTag price={b.booster.cost} t={t} />{b.booster.qty > 1 && <> {t('c/u')}</>}).
          </p>
        )}

        {b.set && (
        <section className="border-t border-zinc-800 pt-2">
          <h4 className="text-sm font-semibold text-zinc-200">{t('Set de campeón completo ({n} piezas) de una vez', { n: b.set.pieces })}</h4>
          <div className="mt-1 grid gap-3 sm:grid-cols-2">
            <ul className="space-y-0.5">
              {b.set.raw.map((r) => (
                <li key={r.name} className={row}>
                  <span className="inline-flex items-center gap-1.5 text-zinc-200"><ItemIcon name={r.name} />{t(r.name)}</span>
                  <span className="tabular-nums font-semibold text-amber-200">×{num(r.qty)}</span>
                </li>
              ))}
            </ul>
            <div>
              <div className="text-base font-semibold tabular-nums"><PriceTag price={b.set.total} t={t} /></div>
              <p className="mt-1 text-xs text-zinc-400">{t('Incluye Monedas Warmaster de otros crafteos previos que todavía no detallamos.')}</p>
            </div>
          </div>
        </section>
        )}
      </div>
    </details>
  );
}

function Fact({ label, value, tone = 'text-zinc-100' }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="rounded border border-zinc-800 bg-zinc-950/40 px-2 py-1.5">
      <dt className="text-xs text-zinc-400">{label}</dt>
      <dd className={`text-base font-semibold tabular-nums ${tone}`}>{value}</dd>
    </div>
  );
}
