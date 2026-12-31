'use client';

import { useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { DamageIcon } from '@/components/icons/StatIcons';
import { allArmorBonuses } from '@/lib/engine/armor';
import { ALL_DAMAGE_TYPES, ARMOR_BONUS_LABELS, ARMOR_BONUS_TYPES, DAMAGE_TYPE_LABELS, PHYSICAL_DAMAGE_TYPES } from '@/lib/engine/constants';
import { bonusName, bonusValue } from '@/lib/bonusDisplay';
import { useT } from '@/i18n/I18nProvider';
import type { ArmorBonusType, ArmorSet, CatalogArmorSet } from '@/types/armor';
import type { DamageTypeName } from '@/types/weapon';

/** Suma de los bonus de las piezas y del conjunto, por tipo. */
function aggregateAllBonuses(armorSet: ArmorSet): Partial<Record<ArmorBonusType, number>> {
  const totals: Partial<Record<ArmorBonusType, number>> = {};
  for (const bonus of allArmorBonuses(armorSet)) {
    totals[bonus.type] = (totals[bonus.type] || 0) + bonus.value;
  }
  return totals;
}

/** Resistencias y bonus que suman las piezas, las mejoras y el conjunto. */
export function ArmorTotals({ armorSet, activePreset }: { armorSet: ArmorSet; activePreset: CatalogArmorSet | null }) {
  const t = useT();
  const bonusTotals = useMemo(() => aggregateAllBonuses(armorSet), [armorSet]);
  const hasBonusTotals = Object.values(bonusTotals).some((v) => v && v > 0);

  const totalResistances = useMemo(() => {
    const res: Partial<Record<DamageTypeName, number>> = {};
    for (const dt of ALL_DAMAGE_TYPES) {
      let total = (armorSet.typeResistance[dt] ?? 0);
      for (const piece of Object.values(armorSet.pieces)) {
        if (!piece?.upgrades) continue;
        for (const upgrade of piece.upgrades) {
          if (upgrade.type === dt) total += upgrade.value;
        }
      }
      if (total > 0) res[dt] = total;
    }
    return res;
  }, [armorSet]);
  const hasResistances = Object.values(totalResistances).some((v) => v && v > 0)
    || armorSet.generalResistance.fisico > 0
    || armorSet.generalResistance.magico > 0;

  return (
    <>
      {/* Resistencias Totales */}
      {hasResistances && (
        <Card title={t("Resistencias Totales (post-armadura)")} className="mb-4">
          {(armorSet.generalResistance.fisico > 0 || armorSet.generalResistance.magico > 0) && (
            <div className="flex gap-6 mb-3 text-base">
              {armorSet.generalResistance.fisico > 0 && (
                <div><span className="text-zinc-300">{t('Física general:')}</span> <span className="text-orange-400 font-semibold">{armorSet.generalResistance.fisico}%</span></div>
              )}
              {armorSet.generalResistance.magico > 0 && (
                <div><span className="text-zinc-300">{t('Mágica general:')}</span> <span className="text-blue-400 font-semibold">{armorSet.generalResistance.magico}%</span></div>
              )}
            </div>
          )}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {ALL_DAMAGE_TYPES.map((dt) => {
              const val = totalResistances[dt] || 0;
              const isPhysical = PHYSICAL_DAMAGE_TYPES.includes(dt);
              const baseRes = armorSet.typeResistance[dt] ?? 0;
              const upgradeRes = val - baseRes;
              return (
                <div key={dt} className="text-center">
                  <div className="text-sm text-zinc-400 mb-1"><DamageIcon type={dt} /> {t(DAMAGE_TYPE_LABELS[dt])}</div>
                  <div className={`text-xl font-bold ${val > 0 ? (isPhysical ? 'text-orange-400' : 'text-blue-400') : 'text-zinc-500'}`}>
                    {val}%
                  </div>
                  {upgradeRes > 0 && (
                    <div className="text-sm text-zinc-400">
                      {baseRes > 0 && <span>{baseRes}% base</span>}
                      {baseRes > 0 && ' + '}<span className="text-amber-300">+{upgradeRes}% mejoras</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Bonus totals summary (pieces + set) */}
      {hasBonusTotals && (
        <Card
          title={
            <span className="flex items-center gap-2">
              {t("Bonus Totales de Armadura")}
              {activePreset && <span className="text-sm text-zinc-400 font-normal">({t('piezas + conjunto')}: {activePreset.nombre})</span>}
            </span>
          }
          className="mb-4"
        >
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-base">
            {ARMOR_BONUS_TYPES.filter((dt) => bonusTotals[dt]).map((dt) => (
              <div key={dt}>
                <span className="text-zinc-300">{bonusName(t(ARMOR_BONUS_LABELS[dt]))}</span>{' '}
                <span className="text-amber-300 font-semibold">{bonusValue(ARMOR_BONUS_LABELS[dt], bonusTotals[dt] ?? 0)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}
