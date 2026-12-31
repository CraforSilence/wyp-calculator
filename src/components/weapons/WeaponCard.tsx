'use client';

import type { Weapon, WeaponCalcResult } from '@/types/weapon';
import { Badge, rarezaToBadgeVariant } from '@/components/ui/Badge';
import { CardActions } from '@/components/ui/CardActions';
import { DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import type { DamageTypeName } from '@/types/weapon';
import { useT } from '@/i18n/I18nProvider';
import { WeaponIcon, isGameIcon } from '@/components/icons/WeaponIcon';
import { DamageText } from '@/components/ui/LabelWithIcon';

interface WeaponCardProps {
  weapon: Weapon;
  calcResult: WeaponCalcResult;
  /** Abre la ficha de solo lectura del arma */
  onView?: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate?: () => void;
  onReset?: () => void;
  onShare?: () => void;
  isModified?: boolean;
}

export function WeaponCard({ weapon, calcResult, onView, onEdit, onDelete, onDuplicate, onReset, onShare, isModified }: WeaponCardProps) {
  const t = useT();
  return (
    <div className={`min-w-0 bg-zinc-900 border rounded-lg p-3 sm:p-4 hover:border-zinc-700 transition-colors ${
      !weapon.isDefault ? 'border-amber-800/50' : isModified ? 'border-yellow-800/50' : 'border-zinc-800'
    }`}>
      <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 mb-2 sm:mb-3">
        <div className="flex items-start gap-3 min-w-[13rem] flex-1 sm:min-w-0">
          {isGameIcon(weapon.icon) ? (
            <img src={weapon.icon} alt="" className="shrink-0 w-11 h-11 sm:w-14 sm:h-14 object-contain" loading="lazy" />
          ) : (
            <span className="inline-flex shrink-0 items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-lg border border-zinc-700 bg-zinc-800 p-1.5">
              <WeaponIcon subcategoria={weapon.subcategoria} className="w-full h-full object-contain" />
            </span>
          )}
          <div className="min-w-0">
            <h3 className="text-base font-semibold leading-snug text-zinc-100 break-words">{weapon.nombre}</h3>
            <div className="mt-1 flex items-center gap-x-2 gap-y-1 flex-wrap">
              <Badge variant={rarezaToBadgeVariant(weapon.rareza)}>{t(weapon.rareza)}</Badge>
              {!weapon.isDefault && <Badge variant="info">{t("Temporal")}</Badge>}
              {isModified && <Badge variant="damage">{t("Modificada")}</Badge>}
              <span className="text-sm text-zinc-400">{t(weapon.subcategoria)} &middot; {t(weapon.velocidad)}</span>
            </div>
          </div>
        </div>
        <div className="ml-auto">
        <CardActions
          onView={onView}
          onShare={onShare}
          onDuplicate={onDuplicate}
          duplicateLabel={t("Duplicar como temporal")}
          onEdit={onEdit}
          onReset={onReset}
          onDelete={onDelete}
          deleteMode={weapon.isDefault ? 'hide' : 'delete'}
        />
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3 text-center">
        <div>
          <div className="text-sm text-zinc-400">{t('Daño')}</div>
          <div className="text-base font-semibold text-zinc-100">{calcResult.danoMin}-{calcResult.danoMax}</div>
        </div>
        {/* En celular el promedio queda en la ficha, para que los datos entren en una sola fila */}
        <div className="hidden sm:block">
          <div className="text-sm text-zinc-400">{t("Promedio")}</div>
          <div className="text-base font-semibold text-zinc-100">{calcResult.danoPromedio}</div>
        </div>
        <div>
          <div className="text-sm text-zinc-400">{t("DPS")}</div>
          <div className="text-base font-bold text-amber-300">{calcResult.dpsEfectivo}</div>
        </div>
        <div>
          <div className="text-sm text-zinc-400">{t("Crit")}</div>
          <div className="text-base font-semibold text-zinc-100">{calcResult.critTotalPct}%</div>
        </div>
        <div>
          <div className="text-sm text-zinc-400">{t("Vel")}</div>
          <div className="text-base font-semibold text-zinc-100">{calcResult.velEfectiva}s</div>
        </div>
      </div>

      {(calcResult.riposteDmg || calcResult.impactoVigoroso || calcResult.cruzDelSur) && (
        <div className="mt-2 pt-2 border-t border-zinc-800 flex flex-wrap gap-x-4 gap-y-1">
          {calcResult.riposteDmg && (
            <div className="text-sm">
              <span className="text-zinc-400">{t("Riposte:")}</span>{' '}
              <span className="text-red-400 font-semibold">{calcResult.riposteDmg}</span>
            </div>
          )}
          {calcResult.impactoVigoroso && (
            <div className="text-sm">
              <span className="text-zinc-400">{t("Impacto Vig:")}</span>{' '}
              <span className="text-orange-400 font-semibold">{calcResult.impactoVigoroso.min}-{calcResult.impactoVigoroso.max}</span>
            </div>
          )}
          {calcResult.cruzDelSur && (
            <div className="text-sm">
              <span className="text-zinc-400">{t("Cruz del Sur:")}</span>{' '}
              <span className="text-sky-400 font-semibold">{calcResult.cruzDelSur.min}-{calcResult.cruzDelSur.max}</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-2 pt-2 border-t border-zinc-800 flex flex-wrap gap-1.5 sm:gap-2">
        {Object.entries(calcResult.desglose).map(([tipo, [min, max]]) => (
          <span key={tipo} className="inline-flex items-center gap-1.5 rounded border border-zinc-800 bg-zinc-950/40 px-2 py-0.5 text-sm">
            <DamageText type={tipo as DamageTypeName} text={t(DAMAGE_TYPE_LABELS[tipo as DamageTypeName] || tipo)} />
            <b className="tabular-nums text-zinc-100">{min === max ? min : `${min}–${max}`}</b>
          </span>
        ))}
        {Object.entries(calcResult.specialDamagePerType).filter(([, v]) => v > 0).map(([tipo, v]) => (
          <span key={`esp-${tipo}`} className="inline-flex items-center gap-1.5 rounded border border-purple-800/50 bg-purple-950/30 px-2 py-0.5 text-sm" title={t("Daño especial de gemas: solo lo reduce el factor de protección (PF)")}>
            <DamageText type={tipo as DamageTypeName} text={t(DAMAGE_TYPE_LABELS[tipo as DamageTypeName] || tipo)} />
            <span className="text-purple-400">{t('especial')}</span>
            <b className="tabular-nums text-purple-300">+{v}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
