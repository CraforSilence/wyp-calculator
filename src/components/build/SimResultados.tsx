'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { WeaponAbility, hasWeaponAbility } from '@/components/weapons/WeaponAbility';
import { HelpTip } from '@/components/ui/HelpTip';
import { DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import type { SimulationResult, SimulationHit } from '@/types/simulation';
import type { DamageTypeName, WeaponCalcResult } from '@/types/weapon';
import { rich, useT } from '@/i18n/I18nProvider';
import { BonusIcon } from '@/components/icons/StatIcons';

interface SimResultadosProps {
  result: SimulationResult;
  /** Stats del arma atacante (calcWeaponDamage) para el recuadro de estadisticas */
  weaponStats?: WeaponCalcResult | null;
  /** El golpe lo recibís vos: cambian los textos. */
  defensive?: boolean;
}

/** Renders per-type damage bars for a given finalDamagePerType record */
function DamagePerTypeBars({ perType, maxReference }: { perType: Record<string, number>; maxReference: number }) {
  const t = useT();
  const types = Object.keys(perType).filter((dt) => perType[dt] > 0).sort((a, b) => perType[b] - perType[a]);
  if (types.length === 0) return <span className="text-sm text-zinc-500">{t('Sin daño')}</span>;
  return (
    <div className="space-y-1">
      {types.map((type) => {
        const val = perType[type];
        const pct = maxReference > 0 ? (val / maxReference) * 100 : 0;
        const label = t(DAMAGE_TYPE_LABELS[type as DamageTypeName] || type);
        return (
          <div key={type} className="flex items-center gap-2">
            <div className="w-24 text-sm text-zinc-300 flex items-center gap-1 shrink-0">
              <BonusIcon bonus={type} />
              <span>{label}</span>
            </div>
            <div className="flex-1 h-4 bg-zinc-800 rounded-full overflow-hidden relative">
              <div className="absolute h-full bg-amber-600/70 rounded-full" style={{ width: `${pct}%` }} />
              <div className="absolute inset-0 flex items-center px-2 text-sm font-medium text-white">{val}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function SimResultados({ result, weaponStats, defensive = false }: SimResultadosProps) {
  const t = useT();
  const maxDmg = Math.max(...result.hits.map((h) => h.totalRawDamage), 1);
  // Las barras no arrancan en 0: si no, todos los golpes llenan casi toda la barra y no se ve
  // la diferencia entre uno y otro. Se deja un margen bajo el golpe mas chico.
  const minFinal = Math.min(...result.hits.map((h) => h.finalDamage));
  const span = maxDmg - minFinal;
  const scaleFloor = Math.max(0, Math.floor(span > 0 ? minFinal - span * 0.35 : minFinal * 0.9));
  const barPct = (v: number) => Math.min(100, Math.max(3, ((v - scaleFloor) / Math.max(maxDmg - scaleFloor, 1)) * 100));
  const avgPct = barPct(result.averageDamage);
  const [expandedHits, setExpandedHits] = useState<Set<number>>(new Set());

  const toggleHit = (hitNum: number) => {
    setExpandedHits((prev) => {
      const next = new Set(prev);
      if (next.has(hitNum)) next.delete(hitNum);
      else next.add(hitNum);
      return next;
    });
  };

  // Global max per-type value (across all hits) for consistent bar scaling
  const globalMaxPerType = Math.max(
    ...result.hits.flatMap((h) => Object.values(h.finalDamagePerType)),
    1
  );

  const avg = (hits: SimulationHit[], key: 'finalDamage' | 'totalRawDamage') =>
    (hits.length ? Math.round(hits.reduce((s, h) => s + h[key], 0) / hits.length) : 0);
  const crits = result.hits.filter((h) => h.isCrit);
  const normals = result.hits.filter((h) => !h.isCrit);
  const rawAvg = avg(result.hits, 'totalRawDamage');
  const stopped = rawAvg > 0 ? Math.round((1 - result.averageDamage / rawAvg) * 100) : 0;
  // El motor marca el mínimo si un solo tipo de daño llega a él: acá cuentan los golpes en que llegaron todos (4 a 8%)
  const minimums = result.hits.filter((h) => h.minimumDamageEnforced && h.finalDamage <= Math.ceil(h.totalRawDamage * 0.08)).length;

  return (
    <div className="space-y-4">
      {/* Qué quiere decir el resultado, en palabras */}
      <div className="space-y-1.5 rounded-lg border border-amber-700/40 bg-amber-500/5 px-4 py-3 text-base text-zinc-200">
        <p className="text-lg">
          {rich(t, defensive ? 'En promedio te saca {dano} de vida por golpe.' : 'En promedio le sacás {dano} de vida por golpe.', {
            dano: <strong className="text-2xl text-amber-300">{result.averageDamage}</strong>,
          })}
        </p>
        <p>
          {t(defensive ? 'Su golpe sale con {bruto} de daño y tus defensas frenan el {pct}%.' : 'Tu golpe sale con {bruto} de daño y sus defensas frenan el {pct}%.', { bruto: rawAvg, pct: stopped })}
          {crits.length > 0 && normals.length > 0 && (
            <> {t('Un golpe normal hace unos {normal}; un crítico, unos {critico}.', { normal: avg(normals, 'finalDamage'), critico: avg(crits, 'finalDamage') })}</>
          )}
        </p>
        {minimums > 0 && (
          <p className={defensive ? 'text-emerald-300' : 'text-amber-300'}>
            {t(defensive
              ? '{n} de {total} golpes te hicieron solo el daño mínimo: tu armadura frena casi todo ese tipo de daño.'
              : '{n} de {total} golpes hicieron solo el daño mínimo: su armadura frena casi todo tu tipo de daño.', { n: minimums, total: result.hits.length })}
          </p>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 stagger-children">
        <Card className="border-amber-800/40">
          <div className="text-center py-1">
            <div className="text-sm text-zinc-400 uppercase tracking-wide">{t('Daño Promedio')}<HelpTip text={t('Promedio de daño final por golpe en esta simulación.')} /></div>
            <div className="text-4xl font-bold text-amber-300 mt-1">{result.averageDamage}</div>
          </div>
        </Card>
        <Card>
          <div className="text-center py-1">
            <div className="text-sm text-zinc-400 uppercase tracking-wide">{t('Daño Total')}<HelpTip text={t('Suma del daño final de todos los golpes.')} /></div>
            <div className="text-2xl font-bold text-zinc-100 mt-1">{result.totalDamage}</div>
          </div>
        </Card>
        <Card className="border-red-900/40">
          <div className="text-center py-1">
            <div className="text-sm text-zinc-400 uppercase tracking-wide">{t('Críticos')}<HelpTip text={t('Golpes críticos obtenidos del total. Crítico = daño x1.5.')} /></div>
            <div className="text-2xl font-bold text-red-400 mt-1">{result.critsLanded}/{result.hits.length}</div>
          </div>
        </Card>
        <Card>
          <div className="text-center py-1">
            <div className="text-sm text-zinc-400 uppercase tracking-wide">{t('Mín / Máx')}<HelpTip text={t('Daño final mínimo y máximo en un solo golpe.')} /></div>
            <div className="text-xl font-bold text-zinc-100 mt-1">
              {Math.min(...result.hits.map((h) => h.finalDamage))} / {Math.max(...result.hits.map((h) => h.finalDamage))}
            </div>
          </div>
        </Card>
      </div>

      {/* Hits visual with expandable per-type breakdown */}
      <Card title={<span>{t("Golpes")}<HelpTip text={t('Barra gris = daño bruto. Barra de color = daño final. Rojo = crítico. La línea blanca marca el promedio.')} /></span>}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-2 text-sm text-zinc-400">
          <p>{t('Hacé clic en un golpe para ver el desglose de daño por tipo.')}</p>
          <p className="flex items-center gap-3">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-600" />{t("normal")}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-600" />{t("crítico")}</span>
            <span className="flex items-center gap-1"><span className="w-0.5 h-3 bg-white/70" />{t("promedio")}</span>
            <span className="text-zinc-500" title={t("Las barras empiezan en este valor para que se note la diferencia entre golpes")}>{t('escala desde {n}', { n: scaleFloor })}</span>
          </p>
        </div>
        <div className="space-y-1">
          {result.hits.map((hit) => {
            const pct = barPct(hit.totalRawDamage);
            const reducPct = hit.totalRawDamage > 0
              ? ((hit.totalRawDamage - hit.finalDamage) / hit.totalRawDamage * 100).toFixed(0)
              : '0';
            const isExpanded = expandedHits.has(hit.hitNumber);
            return (
              <div key={hit.hitNumber}>
                <button
                  data-testid="sim-hit"
                  onClick={() => toggleHit(hit.hitNumber)}
                  className="w-full flex items-center gap-3 py-1 hover:bg-zinc-800/40 rounded transition-colors cursor-pointer"
                >
                  <div className="w-6 text-sm text-zinc-400 text-right shrink-0">{hit.hitNumber}</div>
                  <div className="flex-1">
                    <div className="h-6 bg-zinc-800 rounded-full overflow-hidden relative">
                      <div className="absolute h-full bg-zinc-700 rounded-full" style={{ width: `${pct}%` }} />
                      <div
                        className={`absolute h-full rounded-full ${hit.isCrit ? 'bg-red-600' : 'bg-amber-600'}`}
                        style={{ width: `${barPct(hit.finalDamage)}%` }}
                      />
                      <div className="absolute inset-y-0 w-0.5 bg-white/70" style={{ left: `${avgPct}%` }} aria-hidden />
                      <div className="absolute inset-0 flex items-center px-2 text-sm font-medium text-white">
                        {hit.finalDamage}
                        {hit.isCrit && <span className="ml-1 text-red-200">{t("CRIT")}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="hidden w-20 shrink-0 text-right text-sm sm:block">
                    <span className="text-zinc-400">{t('bruto')}</span>{' '}
                    <span className="text-zinc-300">{Math.round(hit.totalRawDamage)}</span>
                  </div>
                  <div className="w-14 text-right text-sm text-zinc-400 shrink-0">-{reducPct}%</div>
                  <svg
                    className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-150 shrink-0 ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {isExpanded && (
                  <div className="ml-9 mr-2 mb-2 mt-1 pl-3 border-l-2 border-zinc-700">
                    <DamagePerTypeBars perType={hit.finalDamagePerType} maxReference={globalMaxPerType} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Per-type damage breakdown (average) */}
      {(() => {
        const typeTotals: Record<string, number> = {};
        for (const hit of result.hits) {
          for (const [type, val] of Object.entries(hit.finalDamagePerType)) {
            typeTotals[type] = (typeTotals[type] || 0) + val;
          }
        }
        const numHits = result.hits.length;
        const avgPerType: Record<string, number> = {};
        for (const [type, total] of Object.entries(typeTotals)) {
          const avg = Math.round(total / numHits);
          if (avg > 0) avgPerType[type] = avg;
        }
        if (Object.keys(avgPerType).length === 0) return null;
        const maxAvg = Math.max(...Object.values(avgPerType));
        return (
          <Card title={<span>{t('Daño por tipo (promedio)')}<HelpTip text={t('Desglose del daño final promedio por tipo de daño. Muestra cuánto daño de cada tipo pasa las defensas enemigas.')} /></span>}>
            <DamagePerTypeBars perType={avgPerType} maxReference={maxAvg} />
          </Card>
        );
      })()}

      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-base text-zinc-200 hover:bg-zinc-800/50">
          <span><span className="font-semibold text-zinc-100">{t('Ver tablas completas')}</span> <span className="text-zinc-400">· {t('números del arma y cálculo de cada golpe')}</span></span>
          <span aria-hidden className="transition-transform group-open:rotate-180">▾</span>
        </summary>
        <div className="mt-4 space-y-4">
      {/* Weapon stats: base vs after enemy defenses */}
      {weaponStats && (() => {
        const finals = result.hits.map((h) => h.finalDamage);
        const avgRaw = result.hits.reduce((s, h) => s + h.totalRawDamage, 0) / result.hits.length;
        const passRatio = avgRaw > 0 ? result.averageDamage / avgRaw : 0;
        const dpsVsEnemy = Math.round(weaponStats.dpsEfectivo * passRatio * 10) / 10;
        const critObservedPct = Math.round((result.critsLanded / result.hits.length) * 100);
        const ability = hasWeaponAbility(weaponStats) ? <WeaponAbility result={weaponStats} /> : null;
        return (
          <Card title={<span>{t('Estadísticas del arma')}<HelpTip text={t('Base = datos del arma con tu joyería, sin defensas (Comparar muestra el arma sola, sin joyería). Vs enemigo = daño final de la simulación; el DPS vs enemigo es el DPS efectivo escalado por el % de daño que pasa las defensas.')} /></span>}>
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead>
                  <tr className="border-b border-zinc-800 text-sm text-zinc-400 text-left">
                    <th className="py-2 px-2"></th>
                    <th className="py-2 px-2 text-right">{t('Mín')}</th>
                    <th className="py-2 px-2 text-right">{t('Máx')}</th>
                    <th className="py-2 px-2 text-right">{t("Prom")}</th>
                    <th className="py-2 px-2 text-right" title={t('Base: probabilidad de crítico. Vs enemigo: críticos obtenidos en la simulación.')}>{t("Crit%")}</th>
                    <th className="py-2 px-2 text-right">{t("Crit x")}</th>
                    <th className="py-2 px-2 text-right" title={t("Segundos por golpe")}>s/g</th>
                    <th className="py-2 px-2 text-right" title={t("Golpes por segundo")}>g/s</th>
                    <th className="py-2 px-2 text-right font-bold text-amber-500">{t("DPS")}</th>
                    {ability && <th className="py-2 px-2 text-right">{t("Habilidad")}</th>}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-zinc-800/50">
                    <td className="py-2 px-2 text-zinc-300 whitespace-nowrap">{t("Base")}</td>
                    <td className="py-2 px-2 text-right text-zinc-200">{weaponStats.danoMin}</td>
                    <td className="py-2 px-2 text-right text-zinc-200">{weaponStats.danoMax}</td>
                    <td className="py-2 px-2 text-right text-zinc-200">{weaponStats.danoPromedio}</td>
                    <td className="py-2 px-2 text-right text-zinc-200">{weaponStats.critTotalPct}%</td>
                    <td className="py-2 px-2 text-right text-zinc-300">x{weaponStats.critMult}</td>
                    <td className="py-2 px-2 text-right text-zinc-300">{weaponStats.velEfectiva}</td>
                    <td className="py-2 px-2 text-right text-zinc-300">{weaponStats.golpesPorSeg}</td>
                    <td className="py-2 px-2 text-right font-bold text-amber-300">{weaponStats.dpsEfectivo}</td>
                    {ability && <td className="py-2 px-2 text-right whitespace-nowrap">{ability}</td>}
                  </tr>
                  <tr className="border-b border-zinc-800/50">
                    <td className="py-2 px-2 text-zinc-300 whitespace-nowrap">{t("Vs enemigo")}</td>
                    <td className="py-2 px-2 text-right text-zinc-200">{Math.min(...finals)}</td>
                    <td className="py-2 px-2 text-right text-zinc-200">{Math.max(...finals)}</td>
                    <td className="py-2 px-2 text-right text-zinc-200">{result.averageDamage}</td>
                    <td className="py-2 px-2 text-right text-zinc-200">{critObservedPct}%</td>
                    <td className="py-2 px-2 text-right text-zinc-300">x{weaponStats.critMult}</td>
                    <td className="py-2 px-2 text-right text-zinc-300">{weaponStats.velEfectiva}</td>
                    <td className="py-2 px-2 text-right text-zinc-300">{weaponStats.golpesPorSeg}</td>
                    <td className="py-2 px-2 text-right font-bold text-orange-400">~{dpsVsEnemy}</td>
                    {ability && <td className="py-2 px-2 text-right text-zinc-500">-</td>}
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        );
      })()}

      {/* Detail table */}
      <Card title={<span>{t("Detalle")}<HelpTip text={t('Desglose completo de cada golpe: daño bruto, crítico y cada capa de reducción aplicada.')} /></span>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 text-left">
                <th className="py-1 px-2">#</th>
                <th className="py-1 px-2 text-right" title={t('Daño bruto antes de defensas (incluye especial)')}>{t('Bruto')}</th>
                <th className="py-1 px-2 text-center" title={t('Golpe crítico (x1.5 daño)')}>{t("Crit")}</th>
                <th className="py-1 px-2 text-right" title={t('Daño absorbido por armadura (PBA, CA, calidad)')}>{t('Protección')}</th>
                <th className="py-1 px-2 text-right" title={t('Daño reducido por resistencias (general + por tipo)')}>{t("Resistencia")}</th>
                <th className="py-1 px-2 text-right" title={t('Daño absorbido por barrera mágica')}>{t("Barrera")}</th>
                <th className="py-1 px-2 text-center" title={t('Se aplicó el piso mínimo de daño (4-8% siempre pasa)')}>{t('¿Mín?')}</th>
                <th className="py-1 px-2 text-right font-bold" title={t('Daño final que recibe el objetivo')}>{t("Final")}</th>
              </tr>
            </thead>
            <tbody>
              {result.hits.map((hit) => (
                <tr key={hit.hitNumber} className={`border-b border-zinc-800/50 ${hit.isCrit ? 'bg-red-950/20' : ''}`}>
                  <td className="py-1 px-2 text-zinc-400">{hit.hitNumber}</td>
                  <td className="py-1 px-2 text-right text-zinc-200">{Math.round(hit.totalRawDamage)}</td>
                  <td className="py-1 px-2 text-center">{hit.isCrit ? <span className="text-red-400">{t('Sí')}</span> : <span className="text-zinc-500">-</span>}</td>
                  <td className="py-1 px-2 text-right text-orange-400">
                    {Math.round(Object.values(hit.protectionApplied).reduce((s, v) => s + v, 0))}
                  </td>
                  <td className="py-1 px-2 text-right text-blue-400">
                    {Math.round(Object.values(hit.resistanceApplied).reduce((s, v) => s + v, 0))}
                  </td>
                  <td className="py-1 px-2 text-right text-purple-400">
                    {hit.barrierReduction > 0 ? hit.barrierReduction : '-'}
                  </td>
                  <td className="py-1 px-2 text-center">
                    {hit.minimumDamageEnforced ? <span className="text-yellow-400">{t('Sí')}</span> : <span className="text-zinc-500">-</span>}
                  </td>
                  <td className="py-1 px-2 text-right font-bold text-amber-300">{hit.finalDamage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
        </div>
      </details>
    </div>
  );
}
