'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import type { TFunction } from '@/i18n/I18nProvider';
import { ALL_DAMAGE_TYPES, DAMAGE_TYPE_LABELS, MUESCA_TYPES, MUESCA_TYPE_LABELS, isMuescaSpeedType } from '@/lib/engine/constants';
import type { DamageTypeName, MuescaType } from '@/types/weapon';
import { QUALITIES, RARITIES } from '@/data/crafting';
import { WEAPON_KINDS, materialsFor, simulate, type SimResult } from '@/data/upgrade-sim';
import { computeBreakdown } from '@/data/breakdown';
import { formatHms, type Price } from '@/data/upgrades';
import { DamageIcon, StatIcon } from '@/components/icons/StatIcons';
import { DamageText, LabelWithIcon } from '@/components/ui/LabelWithIcon';
import { ItemIcon } from './ItemIcon';

const num = (n: number) => n.toLocaleString('es-AR');

// Mismos bonus que la carga de armas, incluidos los de daño por tipo
const BONUS_OPTIONS = [
  'Chance de crítico', 'Daño crítico', 'Fuerza', 'Destreza', 'Inteligencia', 'Constitución', 'Concentración',
  'Velocidad de ataque', 'Velocidad de invocación', 'Atributo de clase', 'Salud', 'Rango de ataque',
  ...ALL_DAMAGE_TYPES.map((d) => `Daño ${DAMAGE_TYPE_LABELS[d].toLowerCase()}`),
];
const PCT_BONUS = ['Chance de crítico', 'Daño crítico', 'Velocidad de ataque', 'Velocidad de invocación', 'Atributo de clase', 'Rango de ataque'];

type DmgRow = { type: DamageTypeName; min: string; max: string };
type BonusRow = { stat: string; value: string };
type Gem = { type: MuescaType; value: string } | null;

const field = 'rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-base text-zinc-100 focus:border-amber-600 focus:outline-none';
// Los valores del tooltip nunca son negativos: se descarta el signo menos al escribir o pegar
const nonNeg = (v: string) => v.replace(/-/g, '');

const label = 'mb-1 block text-sm font-semibold uppercase tracking-wide text-sky-300';

function PriceTag({ price, t }: { price: Price; t: TFunction }) {
  return (
    <span className="tabular-nums">
      {price.gold ? <span className="text-yellow-200">{num(price.gold)} <span className="text-sm text-yellow-200/70">{t('oro')}</span></span> : null}
      {price.gold && price.wmc ? <span className="px-1 text-zinc-500">+</span> : null}
      {price.wmc ? <span className="text-sky-200">{num(price.wmc)} <span className="text-sm text-sky-200/70">{t('M. Warmaster')}</span></span> : null}
    </span>
  );
}

const Arrow = ({ className = 'h-5 w-5 text-amber-400' }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={`shrink-0 ${className}`} aria-hidden>
    <path d="M7.3 4.3a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 0 1-1.4-1.4L11.6 10 7.3 5.7a1 1 0 0 1 0-1.4z" />
  </svg>
);

/** Gema con su ícono: daño (fuego, hielo…) o velocidad (VA / VI) */
function GemTag({ gem, t }: { gem: NonNullable<Gem>; t: TFunction }) {
  const speed = isMuescaSpeedType(gem.type);
  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-purple-800/60 bg-purple-950/40 px-2 py-0.5 text-base text-purple-100">
      <span className="text-purple-300">◆</span>
      {speed ? <StatIcon id={gem.type === 'attackSpeed' ? 'attackSpeed' : 'castSpeed'} /> : <DamageIcon type={gem.type as DamageTypeName} />}
      {t(MUESCA_TYPE_LABELS[gem.type])}
      <b className="tabular-nums">+{gem.value || 0}{speed ? '%' : ''}</b>
    </span>
  );
}

export function UpgradeSimulator({ t }: { t: TFunction }) {
  // Paso 1: qué arma es
  const [kindId, setKindId] = useState('');
  const [matKey, setMatKey] = useState(''); // "linea|material"
  const [quality, setQuality] = useState('');
  const [rarity, setRarity] = useState('');
  // Paso 2: datos del tooltip
  const [dmgRows, setDmgRows] = useState<DmgRow[]>([{ type: 'cortante', min: '', max: '' }]);
  const [bonusRows, setBonusRows] = useState<BonusRow[]>([{ stat: 'Chance de crítico', value: '' }]);
  const [gem, setGem] = useState<Gem>(null);

  const kind = WEAPON_KINDS.find((k) => k.id === kindId);
  const [line, material] = matKey.split('|') as ['metales' | 'maderas', string];
  const step1Done = !!kind && !!matKey && !!quality && !!rarity;
  const res = useMemo(
    () => (step1Done ? simulate(kind!, line, material, quality, rarity) : undefined),
    [step1Done, kind, line, material, quality, rarity],
  );
  const isLast = step1Done && !res;

  const pickKind = (id: string) => {
    setKindId(id);
    const k = WEAPON_KINDS.find((x) => x.id === id)!;
    if (!materialsFor(k).some((x) => `${x.line}|${x.m.name}` === matKey)) setMatKey('');
  };

  const pill = (on: boolean) =>
    `rounded-md border px-1 py-1.5 text-sm transition-colors cursor-pointer ${
      on ? 'border-amber-500/70 bg-amber-900/30 text-amber-200 font-semibold' : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500'
    }`;

  return (
    <>
      <Card>
        <p className="text-base text-zinc-200">
          {t('Elegí qué arma es y mirá cómo queda al mejorarla: el material siguiente y su máxima mejora, con el nuevo (+X), el crítico y lo que pide cada paso.')}
        </p>
      </Card>

      {/* Paso 1 */}
      <Card title={<span className="text-base">1 · {t('¿Qué arma es?')}</span>}>
        <div>
          <span className={label}>{t('Tipo')}</span>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {WEAPON_KINDS.map((k) => (
              <button
                key={k.id}
                onClick={() => pickKind(k.id)}
                aria-pressed={k.id === kindId}
                className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-base transition-colors cursor-pointer ${
                  k.id === kindId ? 'border-amber-500/70 bg-amber-900/30 text-amber-200' : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500'
                }`}
              >
                <img src={k.icon} alt="" className="h-5 w-5" />
                {t(k.label)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="sim-mat">{t('Material actual')}</label>
            <select id="sim-mat" className={`${field} w-full`} value={matKey} onChange={(e) => setMatKey(e.target.value)} disabled={!kind}>
              <option value="">{kind ? t('Elegí el material…') : t('Primero elegí el tipo')}</option>
              {kind && kind.lines.map((ln) => (
                <optgroup key={ln} label={ln === 'metales' ? t('Metales') : t('Maderas')}>
                  {materialsFor(kind).filter((x) => x.line === ln).map(({ m }) => (
                    <option key={m.name} value={`${ln}|${m.name}`}>{t(m.name)}</option>
                  ))}
                </optgroup>
              ))}
            </select>

            <span className={`${label} mt-3`}>{t('Calidad')}</span>
            <div className="grid grid-cols-5 gap-1">
              {QUALITIES.map((q) => (
                <button key={q.name} onClick={() => setQuality(q.name)} aria-pressed={quality === q.name} className={pill(quality === q.name)}>
                  {t(q.name)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className={label}>{t('Rareza')}</span>
            <div className="flex gap-1.5">
              {RARITIES.map((r) => (
                <button
                  key={r.name}
                  onClick={() => setRarity(r.name)}
                  aria-pressed={rarity === r.name}
                  className={`flex-1 rounded-md border px-2 py-1.5 text-base transition-colors cursor-pointer ${
                    rarity === r.name
                      ? r.name === 'Mágica' ? 'border-blue-500/70 bg-blue-900/40 text-blue-200'
                        : r.name === 'Épica' ? 'border-purple-500/70 bg-purple-900/40 text-purple-200'
                          : 'border-orange-500/70 bg-orange-900/40 text-orange-200'
                      : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  {t(r.name)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Paso 2 */}
      {isLast && <Card><p className="text-base text-cyan-200">{t('Ese ya es el último material: no tiene mejora siguiente.')}</p></Card>}
      {res && (
        <Card title={<span className="text-base">2 · {t('Datos del arma (del tooltip)')}</span>}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className={label}>{t('Daño (+X)')}</span>
              <div className="flex items-baseline gap-2 rounded-md border border-amber-700/50 bg-amber-950/20 px-3 py-1.5">
                <b className="text-2xl tabular-nums text-amber-200">(+{res.current})</b>
                <span className="text-sm text-zinc-400">{t('{mat} · {q} · {r}', { mat: t(material), q: t(quality), r: t(rarity) })}</span>
              </div>
              <p className="mt-1 text-sm text-zinc-400">{t('Sale del material, la calidad y la rareza (Tabla de daño).')}</p>
            </div>
            <div>
              <span className={label}>{t('Gema')}</span>
              <label className="flex items-center gap-2 text-base text-zinc-200">
                <input type="checkbox" checked={!!gem} onChange={(e) => setGem(e.target.checked ? { type: 'fuego', value: '' } : null)} className="h-4 w-4 accent-amber-500" />
                {t('Tiene gema')}
              </label>
              {gem && (
                <div className="mt-2 flex items-center gap-1.5">
                  <select className={`${field} w-48`} value={gem.type} onChange={(e) => setGem({ ...gem, type: e.target.value as MuescaType })}>
                    <optgroup label={t('Daño')}>
                      {MUESCA_TYPES.filter((m) => !isMuescaSpeedType(m)).map((m) => <option key={m} value={m}>{t(MUESCA_TYPE_LABELS[m])}</option>)}
                    </optgroup>
                    <optgroup label={t('Velocidad')}>
                      {MUESCA_TYPES.filter((m) => isMuescaSpeedType(m)).map((m) => <option key={m} value={m}>{t(MUESCA_TYPE_LABELS[m])}</option>)}
                    </optgroup>
                  </select>
                  <input type="number" min={0} className={`${field} w-24`} value={gem.value} placeholder="0" onChange={(e) => setGem({ ...gem, value: nonNeg(e.target.value) })} />
                </div>
              )}
            </div>
          </div>

          <div className="mt-4">
            <span className={label}>{t('Tipos de daño')}</span>
            <div className="space-y-1.5">
              {dmgRows.map((row, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <select className={`${field} w-40`} value={row.type} onChange={(e) => setDmgRows(dmgRows.map((r, j) => (j === i ? { ...r, type: e.target.value as DamageTypeName } : r)))}>
                    {ALL_DAMAGE_TYPES.map((d) => <option key={d} value={d}>{t(DAMAGE_TYPE_LABELS[d])}</option>)}
                  </select>
                  <input type="number" min={0} className={`${field} w-24`} value={row.min} placeholder={t('Mín')} onChange={(e) => setDmgRows(dmgRows.map((r, j) => (j === i ? { ...r, min: nonNeg(e.target.value) } : r)))} />
                  <span className="text-zinc-500">–</span>
                  <input type="number" min={0} className={`${field} w-24`} value={row.max} placeholder={t('Máx')} onChange={(e) => setDmgRows(dmgRows.map((r, j) => (j === i ? { ...r, max: nonNeg(e.target.value) } : r)))} />
                  {dmgRows.length > 1 && (
                    <button onClick={() => setDmgRows(dmgRows.filter((_, j) => j !== i))} className="px-2 text-red-400 hover:text-red-300 cursor-pointer" aria-label={t('Quitar')}>×</button>
                  )}
                </div>
              ))}
              <button onClick={() => setDmgRows([...dmgRows, { type: 'fuego', min: '', max: '' }])} className="text-sm font-medium text-amber-300 hover:text-amber-200 cursor-pointer">+ {t('Agregar tipo de daño')}</button>
            </div>
          </div>

          <div className="mt-4">
            <span className={label}>{t('Bonus que trae')}</span>
            <div className="space-y-1.5">
              {bonusRows.map((row, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <select className={`${field} w-56`} value={row.stat} onChange={(e) => setBonusRows(bonusRows.map((r, j) => (j === i ? { ...r, stat: e.target.value } : r)))}>
                    {BONUS_OPTIONS.map((b) => <option key={b} value={b}>{t(b)}</option>)}
                  </select>
                  <input type="number" min={0} className={`${field} w-24`} value={row.value} placeholder="0" onChange={(e) => setBonusRows(bonusRows.map((r, j) => (j === i ? { ...r, value: nonNeg(e.target.value) } : r)))} />
                  {bonusRows.length > 1 && (
                    <button onClick={() => setBonusRows(bonusRows.filter((_, j) => j !== i))} className="px-2 text-red-400 hover:text-red-300 cursor-pointer" aria-label={t('Quitar')}>×</button>
                  )}
                </div>
              ))}
              <button onClick={() => setBonusRows([...bonusRows, { stat: 'Fuerza', value: '' }])} className="text-sm font-medium text-amber-300 hover:text-amber-200 cursor-pointer">+ {t('Agregar bonus')}</button>
              <p className="text-sm text-zinc-400">{t('Si tiene varias líneas de "Chance de crítico", cargá solo la primera: es la del material.')}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Resultado */}
      {res && kind && (
        <Result t={t} kindLabel={kind.label} material={material} quality={quality} rarity={rarity} res={res}
          dmgRows={dmgRows} bonusRows={bonusRows} gem={gem} critConfirmed={kind.critConfirmed} />
      )}
    </>
  );
}

type Stage = 'now' | 'next' | 'max';

function Result({ t, kindLabel, material, quality, rarity, res, dmgRows, bonusRows, gem, critConfirmed }: {
  t: TFunction; kindLabel: string; material: string; quality: string; rarity: string; res: SimResult;
  dmgRows: DmgRow[]; bonusRows: BonusRow[]; gem: Gem; critConfirmed: boolean;
}) {
  const rarityColor = rarity === 'Mágica' ? 'text-blue-300' : rarity === 'Épica' ? 'text-purple-300' : 'text-orange-300';
  const dmg = dmgRows.filter((r) => r.min !== '' || r.max !== '');
  const bon = bonusRows.filter((r) => r.value !== '');
  const firstCrit = bon.findIndex((b) => b.stat === 'Chance de crítico');
  const breakdown = res.step ? computeBreakdown(res.step) : undefined;
  const nextIsMax = res.next.name === res.max.tier.name;
  // Costo de llevarla al máximo: suma de los desgloses de cada salto
  const maxTotal = res.max.steps.reduce<Price>((acc, st) => {
    const b = computeBreakdown(st);
    return { gold: (acc.gold ?? 0) + (b?.total.gold ?? 0), wmc: (acc.wmc ?? 0) + (b?.total.wmc ?? 0) };
  }, {});

  // Una columna; función y no componente para no recrearlo en cada render
  const side = (stage: Stage) => {
    const tier = stage === 'now' ? material : stage === 'next' ? res.next.name : res.max.tier.name;
    const bonus = stage === 'now' ? res.current : stage === 'next' ? res.newBonus : res.max.bonus;
    const critDelta = stage === 'now' ? 0 : stage === 'next' ? res.critDelta : res.max.critDelta;
    const tone = stage === 'now' ? 'border-zinc-700 bg-zinc-950/40' : stage === 'next' ? 'border-amber-600/60 bg-amber-950/20' : 'border-cyan-600/60 bg-cyan-950/20';
    const head = stage === 'now' ? 'text-zinc-400' : stage === 'next' ? 'text-amber-300' : 'text-cyan-300';
    const big = stage === 'now' ? 'text-xl text-zinc-100' : stage === 'next' ? 'text-2xl text-amber-200' : 'text-2xl text-cyan-200';
    return (
      <div className={`rounded-lg border p-3 ${tone}`}>
        <div className={`text-sm font-semibold uppercase tracking-wide ${head}`}>
          {stage === 'now' ? t('Ahora') : stage === 'next' ? t('Después de la mejora') : t('Máxima mejora')}
        </div>
        <div className={`mt-1 text-lg font-semibold ${rarityColor}`}>{t(kindLabel)}</div>
        <div className="text-base text-zinc-300">
          {t('de {material}', { material: t(tier) })}{' '}(<span className="text-amber-200">{t(quality)}</span>) · <span className={rarityColor}>{t(rarity)}</span>
        </div>
        <div className="mt-2 text-base text-zinc-200">
          {t('Daño')} <b className={`tabular-nums ${big}`}>(+{bonus})</b>
          {stage !== 'now' && <span className="ml-2 text-base font-semibold text-emerald-300">+{bonus - res.current}</span>}
        </div>
        {dmg.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {dmg.map((r, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 rounded border border-zinc-800 bg-zinc-950/40 px-2 py-0.5 text-sm">
                <DamageText type={r.type} text={t(DAMAGE_TYPE_LABELS[r.type])} />
                <b className="tabular-nums text-zinc-100">{r.min}{r.max && r.max !== r.min ? `–${r.max}` : ''}</b>
              </span>
            ))}
          </div>
        )}
        {bon.length > 0 && (
          <ul className="mt-2 space-y-0.5 border-t border-zinc-800 pt-2">
            {bon.map((b, i) => {
              const v = Number(b.value);
              const isCrit = i === firstCrit;
              const shown = isCrit ? Math.round((v + critDelta) * 10) / 10 : v;
              return (
                <li key={i} className="flex justify-between gap-3 text-base">
                  <span className="text-sky-200"><LabelWithIcon label={b.stat} text={t(b.stat)} /></span>
                  <span className="tabular-nums text-sky-100">
                    +{shown}{PCT_BONUS.includes(b.stat) ? '%' : ''}
                    {isCrit && critDelta > 0 && <b className="ml-1.5 text-emerald-300">(+{critDelta})</b>}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {gem && <div className="mt-2"><GemTag gem={gem} t={t} /></div>}
      </div>
    );
  };

  return (
    <>
      <Card title={<span className="text-base">3 · {t('Cómo queda')}</span>}>
        <div className="grid items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr]">
          {side('now')}
          <div className="flex items-center justify-center"><Arrow className="h-8 w-8 rotate-90 text-amber-400 sm:rotate-0" /></div>
          {side('next')}
        </div>

        <ul className="mt-3 space-y-1 text-sm text-zinc-300">
          <li>✓ {t('El (+X) sale de la misma fórmula que la Tabla de daño.')}</li>
          <li>{critConfirmed ? '✓' : '≈'} {t('El crítico sube +{n} por el material.', { n: res.critDelta })} {!critConfirmed && <span className="text-zinc-400">{t('(confirmado en arcos; en este tipo de arma es estimado)')}</span>}</li>
          <li>= {t('El daño base y los tipos de daño no cambian.')}</li>
          <li className="text-zinc-400">? {t('Los demás bonus, la gema, el peso y la durabilidad se muestran iguales: todavía no lo confirmamos.')}</li>
        </ul>

        {res.step && (
          <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
            <div className="flex flex-wrap items-center gap-2 text-base font-semibold">
              <span className="text-zinc-300">{t(material)}</span>
              <Arrow />
              <span className="text-amber-200">{t(res.next.name)}</span>
            </div>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <ul className="space-y-0.5">
                {(res.step.items ?? []).map((it) => (
                  <li key={it.name} className="flex justify-between gap-3 text-base">
                    <span className="inline-flex items-center gap-1.5 text-zinc-200"><ItemIcon name={it.name} />{t(it.name)}</span>
                    <b className="tabular-nums text-amber-200">×{it.qty}</b>
                  </li>
                ))}
              </ul>
              <dl className="space-y-0.5 text-sm">
                <div className="flex justify-between gap-2"><dt className="text-zinc-400">{t('Costo de la mejora')}</dt><dd className="font-semibold"><PriceTag price={res.step.cost} t={t} /></dd></div>
                <div className="flex justify-between gap-2"><dt className="text-zinc-400">{t('Éxito')}</dt><dd className="font-semibold text-lime-300">{res.step.success}%</dd></div>
                {res.step.seconds !== undefined && <div className="flex justify-between gap-2"><dt className="text-zinc-400">{t('Tiempo')}</dt><dd className="text-sky-200 tabular-nums">{formatHms(res.step.seconds)}</dd></div>}
                {res.step.craftingLevel !== undefined && <div className="flex justify-between gap-2"><dt className="text-zinc-400">{t('Nivel de crafting')}</dt><dd className="font-semibold text-amber-200">{res.step.craftingLevel}</dd></div>}
                {breakdown && <div className="flex justify-between gap-2 border-t border-zinc-800 pt-1"><dt className="text-zinc-300">{t('Total desde cero')}</dt><dd className="font-bold"><PriceTag price={breakdown.total} t={t} /></dd></div>}
              </dl>
            </div>
          </div>
        )}
      </Card>

      {/* Máxima mejora: Xymerald / Lámina de Xymerald */}
      {!nextIsMax && (
        <Card className="border-cyan-900/60" title={<span className="text-base text-cyan-200">4 · {t('En su máxima mejora: {tier}', { tier: t(res.max.tier.name) })}</span>}>
          <div className="grid items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr]">
            {side('now')}
            <div className="flex items-center justify-center"><Arrow className="h-8 w-8 rotate-90 text-cyan-400 sm:rotate-0" /></div>
            {side('max')}
          </div>
          <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
            <div className="text-sm font-semibold uppercase tracking-wide text-sky-300">{t('Mejoras que faltan ({n})', { n: res.max.steps.length })}</div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-base">
              {res.max.steps.map((st, i) => (
                <span key={st.to} className="inline-flex items-center gap-1.5">
                  {i === 0 && <span className="text-zinc-300">{t(st.from)}</span>}
                  <Arrow className={`h-5 w-5 ${st.shared ? 'text-cyan-400' : 'text-amber-400'}`} />
                  <span className={st.shared ? 'text-cyan-200' : 'text-amber-200'}>{t(st.to)}</span>
                  <span className="text-sm text-zinc-400">({st.success}%)</span>
                </span>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-zinc-800 pt-2">
              <span className="text-base font-bold text-cyan-200">{t('Costo total hasta el máximo')}</span>
              <span className="text-lg font-bold"><PriceTag price={maxTotal} t={t} /></span>
            </div>
            <p className="mt-1 text-sm text-zinc-400">{t('Desde los materiales crudos, sin contar intentos fallidos. El detalle de cada salto está en la pestaña Mejoras.')}</p>
          </div>
        </Card>
      )}
    </>
  );
}
