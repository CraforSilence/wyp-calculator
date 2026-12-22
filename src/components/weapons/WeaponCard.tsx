'use client';

import type { Weapon, WeaponCalcResult } from '@/types/weapon';
import { Badge, rarezaToBadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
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
    <div className={`min-w-0 bg-zinc-900 border rounded-lg p-4 hover:border-zinc-700 transition-colors ${
      !weapon.isDefault ? 'border-amber-800/50' : isModified ? 'border-yellow-800/50' : 'border-zinc-800'
    }`}>
      <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 mb-3">
        <div className="flex items-start gap-3 min-w-0 basis-full sm:basis-auto sm:flex-1">
          {isGameIcon(weapon.icon) ? (
            <img src={weapon.icon} alt="" className="shrink-0 w-14 h-14 object-contain" loading="lazy" />
          ) : (
            <span className="inline-flex shrink-0 items-center justify-center w-14 h-14 rounded-lg border border-zinc-700 bg-zinc-800 p-1.5">
              <WeaponIcon subcategoria={weapon.subcategoria} className="w-full h-full object-contain" />
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-semibold text-zinc-100 break-words">{weapon.nombre}</h3>
              <Badge variant={rarezaToBadgeVariant(weapon.rareza)}>{t(weapon.rareza)}</Badge>
              {!weapon.isDefault && <Badge variant="info">{t("Temporal")}</Badge>}
              {isModified && <Badge variant="damage">{t("Modificada")}</Badge>}
            </div>
            <div className="text-sm text-zinc-400 mt-0.5">
              {t(weapon.subcategoria)} &middot; {t(weapon.velocidad)}
            </div>
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          {onView && (
            <Button size="sm" variant="ghost" onClick={onView} title={t("Ver detalle")}>{t("Ver")}</Button>
          )}
          {onShare && (
            <Button size="sm" variant="ghost" onClick={onShare} title={t("Compartir")}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            </Button>
          )}
          {onDuplicate && (
            <Button size="sm" variant="ghost" onClick={onDuplicate} title={t("Duplicar como temporal")}>{t("Dup")}</Button>
          )}
          <Button size="sm" variant="ghost" onClick={onEdit}>{t("Editar")}</Button>
          {onReset && (
            <Button size="sm" variant="secondary" onClick={onReset} title={t("Restaurar original")}>{t("Reset")}</Button>
          )}
          <Button size="sm" variant="danger-ghost" onClick={onDelete} title={weapon.isDefault ? t("Ocultar") : t("Eliminar")}>
            {weapon.isDefault ? t('Ocultar') : 'x'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 text-center">
        <div>
          <div className="text-sm text-zinc-400">{t('Daño')}</div>
          <div className="text-base font-semibold text-zinc-100">{calcResult.danoMin}-{calcResult.danoMax}</div>
        </div>
        <div>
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
        <div className="mt-2 pt-2 border-t border-zinc-800 flex gap-4">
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

      <div className="mt-2 pt-2 border-t border-zinc-800 flex flex-wrap gap-2">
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
