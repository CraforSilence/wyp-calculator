'use client';

import { CompareCardFooter } from './CompareItemModals';
import { ARMOR_BONUS_LABELS } from '@/lib/engine/constants';
import { BonusIcon } from '@/components/icons/StatIcons';
import { ArmorSetIcon } from '@/components/icons/ArmorSetIcon';
import type { ArmorBonus, CatalogArmorSet } from '@/types/armor';
import type { Subclase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';
import { bonusName, bonusValue } from '@/lib/bonusDisplay';

export interface ArmorBestFlags {
  received: boolean;
  total: boolean;
  fisica: boolean;
  magica: boolean;
}

interface ArmorCompareCardProps {
  set: CatalogArmorSet;
  color: string;
  defender: Subclase;
  armorClass: number;
  fisica: number;
  magica: number;
  total: number;
  bonuses: ArmorBonus[];
  /** Piezas cargadas en la comparación que el set no trae (escudo, brazalete). */
  extras?: ('escudo' | 'brazalete')[];
  /** Daño total que recibe en la simulación (null si no hay arma para golpear). */
  received: number | null;
  /** % de daño de más que recibe contra el mejor set (0 = el mejor). */
  receivedDiffPct: number;
  best: ArmorBestFlags;
  rank?: number;
  onRemove: () => void;
  /** Abren la ficha o el formulario en un modal, sin salir de Comparar */
  onView?: () => void;
  onEdit?: () => void;
}

/** Defensivos primero: son los que cambian el daño recibido. */
const DEFENSIVE = new Set(['armaduraPct', 'bloqueo', 'resistirFisico', 'resistirMagico', 'resistirFuego', 'resistirHielo',
  'resistirElectricidad', 'resistirAplastante', 'resistirCortante', 'resistirPunzante', 'reduccionMelee']);

export function ArmorCompareCard({
  set, color, defender, armorClass, fisica, magica, total, bonuses, extras = [], received, receivedDiffPct, best, rank, onRemove, onView, onEdit,
}: ArmorCompareCardProps) {
  const t = useT();
  const sorted = [...bonuses].sort((a, b) => Number(DEFENSIVE.has(b.type)) - Number(DEFENSIVE.has(a.type)));
  const num = (on: boolean) => (on ? 'text-emerald-400' : 'text-zinc-100');

  return (
    <div className="relative flex flex-col bg-zinc-900 border border-zinc-800 rounded-lg p-4 border-t-4 animate-fade-in-up" style={{ borderTopColor: color }}>
      <div className="flex items-start justify-between gap-2">
        <ArmorSetIcon set={set} className="w-10 h-10" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            {rank !== undefined && (
              <span className={`shrink-0 text-sm font-bold tabular-nums ${rank === 1 ? 'text-amber-300' : 'text-zinc-400'}`}>#{rank}</span>
            )}
            <h3 className="text-base font-semibold text-zinc-100 break-words leading-snug" title={set.nombre}>{set.nombre}</h3>
          </div>
          <p className="text-sm text-zinc-400 mt-0.5">
            {t(defender)} &middot; {t('clase de armadura x{n}', { n: armorClass.toFixed(2) })}
          </p>
          {extras.map((slot) => (
            <p key={slot} className="mt-1 mr-1 inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800/60 px-1.5 py-0.5 text-sm text-zinc-200">
              <img src={`/icons/${slot}.svg`} alt="" className="w-3 h-3" /> {t(slot === 'escudo' ? '+ tu escudo' : '+ tu brazalete')}
            </p>
          ))}
        </div>
        <button
          onClick={onRemove}
          className="shrink-0 w-6 h-6 rounded text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-colors cursor-pointer"
          title={t("Quitar de la comparación")}
          aria-label={t("Quitar de la comparación")}
        >
          ×
        </button>
      </div>

      {received !== null && (
        <div className="mt-3 rounded-md bg-zinc-800/50 px-3 py-2">
          <div className="text-sm uppercase tracking-wide text-zinc-400">{t("Daño recibido (10 golpes)")}</div>
          <div className="flex items-baseline justify-between gap-2">
            <span className={`text-2xl font-bold tabular-nums ${num(best.received)}`}>{received}</span>
            <span className={`text-sm ${best.received ? 'text-emerald-400' : 'text-zinc-400'}`}>
              {best.received ? t("🏆 recibe menos") : receivedDiffPct === 0 ? t("empate") : t('+{pct}% más', { pct: receivedDiffPct.toFixed(1) })}
            </span>
          </div>
        </div>
      )}

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-sm text-zinc-400">{t("Física")}</div>
          <div className={`text-base font-semibold tabular-nums ${num(best.fisica)}`}>{Math.round(fisica)}</div>
        </div>
        <div>
          <div className="text-sm text-zinc-400">{t("Mágica")}</div>
          <div className={`text-base font-semibold tabular-nums ${num(best.magica)}`}>{Math.round(magica)}</div>
        </div>
        <div>
          <div className="text-sm text-zinc-400">{t("Total")}</div>
          <div className={`text-base font-bold tabular-nums ${best.total ? 'text-emerald-400' : 'text-amber-300'}`}>{Math.round(total)}</div>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-zinc-800 flex flex-wrap gap-x-3 gap-y-1">
        {sorted.map((b) => (
          <span key={b.type} className={`text-sm ${DEFENSIVE.has(b.type) ? 'text-zinc-200' : 'text-zinc-400'}`}>
            <BonusIcon bonus={b.type} /> {bonusName(t(ARMOR_BONUS_LABELS[b.type]))} <span className="font-medium text-amber-300">{bonusValue(ARMOR_BONUS_LABELS[b.type], b.value)}</span>
          </span>
        ))}
        {sorted.length === 0 && <span className="text-sm text-zinc-500">{t('Sin bonus')}</span>}
      </div>
      {onView && onEdit && <div className="mt-auto"><CompareCardFooter onView={onView} onEdit={onEdit} /></div>}
    </div>
  );
}
