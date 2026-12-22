'use client';

import { CompareCardFooter } from './CompareItemModals';
import { Badge, rarezaToBadgeVariant } from '@/components/ui/Badge';
import { WeaponAbility } from '@/components/weapons/WeaponAbility';
import { DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import type { DamageTypeName, Weapon, WeaponCalcResult } from '@/types/weapon';
import { critHitAvg } from '@/lib/engine/damage';
import { useT } from '@/i18n/I18nProvider';
import { DamageIcon } from '@/components/icons/StatIcons';
import { WeaponTile } from '@/components/icons/WeaponIcon';

export interface BestFlags {
  dps: boolean;
  prom: boolean;
  vel: boolean;
  crit: boolean;
  critHit: boolean;
  ability: boolean;
}

interface CompareCardProps {
  weapon: Weapon;
  result: WeaponCalcResult;
  best: BestFlags;
  /** Puesto por DPS entre las armas elegidas (1 = la mejor); sin puesto si hay una sola */
  rank?: number;
  /** Diferencia de DPS contra la mejor, en %; 0 para la mejor */
  dpsDiffPct?: number;
  onRemove: () => void;
  /** Abren la ficha o el formulario en un modal, sin salir de Comparar */
  onView?: () => void;
  onEdit?: () => void;
}

/** Un dato del resumen: el mejor de la comparación va en verde. */
function Stat({ label, hint, best, wide, children }: { label: string; hint?: string; best?: boolean; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={`rounded px-2 py-1 ${wide ? 'col-span-2 flex items-baseline justify-between gap-2' : ''} ${best ? 'bg-emerald-500/10' : 'bg-zinc-950/50'}`} title={hint}>
      <div className="text-xs uppercase tracking-wide text-zinc-400">{label}</div>
      <div className={`text-base tabular-nums ${best ? 'text-emerald-400 font-semibold' : 'text-zinc-100'}`}>{children}</div>
    </div>
  );
}

/** Medallas del podio por DPS: oro, plata y bronce */
const RANK_STYLES = ['bg-amber-500 text-zinc-950', 'bg-zinc-300 text-zinc-900', 'bg-orange-800 text-orange-100'];

export function CompareCard({ weapon, result, best, rank, dpsDiffPct = 0, onRemove, onView, onEdit }: CompareCardProps) {
  const t = useT();

  return (
    <div className={`bg-zinc-900 border rounded-lg p-4 flex flex-col animate-fade-in-up ${best.dps ? 'border-amber-600/60' : 'border-zinc-800'}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        {/* Ícono con el puesto encima; nombre con todo el ancho y los datos abajo */}
        <div className="relative shrink-0">
          <WeaponTile subcategoria={weapon.subcategoria} rareza={weapon.rareza} icon={weapon.icon} className="w-10 h-10" />
          {rank !== undefined && (
            <span
              className={`absolute -top-2 -left-2 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold ring-2 ring-zinc-900 ${RANK_STYLES[rank - 1] ?? 'bg-zinc-700 text-zinc-200'}`}
              title={t('Puesto {n} por DPS', { n: rank })}
            >
              {rank}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-zinc-100 leading-snug break-words">{weapon.nombre}</h3>
          <p className="text-sm text-zinc-400 leading-snug mt-0.5">{t(weapon.subcategoria)} &middot; {t(weapon.velocidad)}</p>
          <div className="mt-1">
            <Badge variant={rarezaToBadgeVariant(weapon.rareza)}>{t(weapon.rareza)}</Badge>
          </div>
        </div>
        <button
          onClick={onRemove}
          title={t('Quitar de la comparación')}
          className="shrink-0 w-6 h-6 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          &times;
        </button>
      </div>

      {/* DPS destacado */}
      <div
        className={`mt-3 rounded border px-3 py-2 ${best.dps ? 'bg-amber-500/10 border-amber-600/40' : 'bg-zinc-950/60 border-zinc-800'}`}
        title={t("Daño por segundo: promedio por golpe × golpes por segundo, con el crítico incluido")}
      >
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-zinc-400">{t("DPS efectivo")}</span>
          <span className="text-2xl font-bold text-amber-300 tabular-nums">{result.dpsEfectivo}</span>
        </div>
        {rank !== undefined && (
          <div className={`text-right text-sm ${best.dps ? 'text-amber-500' : 'text-zinc-400'}`}>
            {best.dps ? t("🏆 la mejor") : dpsDiffPct === 0 ? t("empata con la mejor") : t('{pct}% vs la mejor', { pct: dpsDiffPct.toFixed(1) })}
          </div>
        )}
      </div>

      {/* Resumen para comparar de un vistazo; el detalle completo está en "Ver" */}
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <Stat label={t("Daño")} hint={t("Mínimo y máximo por golpe, antes de la armadura del enemigo")}>{result.danoMin}–{result.danoMax}</Stat>
        <Stat label={t("Promedio")} best={best.prom}>{result.danoPromedio}</Stat>
        <Stat label={t("Velocidad")} best={best.vel} hint={t("Segundos por golpe (menos es mejor)")}>{result.velEfectiva} s/g</Stat>
        <Stat label={t("Crítico")} best={best.crit} hint={t("Chance de pegar crítico")}>{result.critTotalPct}%</Stat>
        <Stat label={t("Golpe crítico")} best={best.critHit} wide>{critHitAvg(result)}</Stat>
        <Stat label={t("Habilidad")} best={best.ability} wide hint={t("Golpe especial de la categoría del arma (Riposte en lanzas, Impacto Vigoroso en mazas, etc.)")}>
          <WeaponAbility result={result} fallback={<span className="text-zinc-500">—</span>} />
        </Stat>
      </div>

      {/* Tipos de daño en una línea; el especial (gemas y joyería) en violeta, como en Armas */}
      <div className="mt-2 flex flex-wrap gap-1">
        {(Object.entries(result.desglose) as [DamageTypeName, [number, number]][]).map(([tipo, [min, max]]) => (
          <span key={tipo} title={t(DAMAGE_TYPE_LABELS[tipo] || tipo)} className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800/70 px-1.5 py-0.5 text-sm text-zinc-200 tabular-nums">
            <DamageIcon type={tipo} />{min === max ? min : `${min}–${max}`}
          </span>
        ))}
        {(Object.entries(result.specialDamagePerType) as [DamageTypeName, number][]).filter(([, v]) => v > 0).map(([tipo, v]) => (
          <span key={`esp-${tipo}`} title={t("Daño especial de gemas: solo lo reduce el factor de protección (PF)")} className="inline-flex items-center gap-1 rounded border border-purple-800/50 bg-purple-950/30 px-1.5 py-0.5 text-sm text-purple-200 tabular-nums">
            <DamageIcon type={tipo} />+{v}
          </span>
        ))}
      </div>
      {onView && onEdit && <div className="mt-auto"><CompareCardFooter onView={onView} onEdit={onEdit} /></div>}
    </div>
  );
}
