'use client';

import { useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { DAMAGE_TYPE_LABELS, ALL_DAMAGE_TYPES, ARMOR_BONUS_LABELS } from '@/lib/engine/constants';
import { calcTotalProtection, filterArmorForSubclase, setBonusesFor } from '@/lib/engine/armor';
import type { Subclase } from '@/types/character';
import type { CatalogArmorSet, ArmorBonus, ArmorBonusType } from '@/types/armor';
import { useT } from '@/i18n/I18nProvider';

interface ArmorComparisonProps {
  sets: CatalogArmorSet[];
  /** Una para todos los sets (la del personaje) o una por set (la de su subclase). */
  armorClass: number | ((set: CatalogArmorSet) => number);
}

export function ArmorComparison({ sets, armorClass }: ArmorComparisonProps) {
  const t = useT();
  const results = useMemo(() => {
    return sets.map((set) => {
      const fakeArmorSet = {
        pieces: set.subclase ? filterArmorForSubclase(set, set.subclase as Subclase).pieces : set.pieces,
        bonusArmaduraPct: 0,
        generalResistance: { fisico: 0, magico: 0 } as Record<string, number>,
        typeResistance: {},
        barrierPoints: {},
        meleeDmgReductionPct: 0,
        rangedDmgReductionPct: 0,
        bonusConjunto: setBonusesFor(set, set.subclase),
      };
      const prot = calcTotalProtection(fakeArmorSet, typeof armorClass === 'function' ? armorClass(set) : armorClass);
      const totalProt = Object.values(prot.perType).reduce((a, b) => a + b, 0);
      return { set, prot, totalProt };
    });
  }, [sets, armorClass]);

  const maxTotal = Math.max(...results.map((r) => r.totalProt), 1);
  const maxPerType = useMemo(() => {
    const m: Record<string, number> = {};
    for (const dt of ALL_DAMAGE_TYPES) {
      m[dt] = Math.max(...results.map((r) => r.prot.perType[dt] || 0), 1);
    }
    return m;
  }, [results]);

  /** Totaliza bonuses de piezas + conjunto para un set */
  const getTotalBonuses = (set: CatalogArmorSet): ArmorBonus[] => {
    const totals = new Map<ArmorBonusType, number>();
    for (const piece of Object.values(set.pieces)) {
      if (!piece) continue;
      for (const b of piece.bonuses) {
        totals.set(b.type, (totals.get(b.type) || 0) + b.value);
      }
    }
    for (const b of setBonusesFor(set, set.subclase)) {
      totals.set(b.type, (totals.get(b.type) || 0) + b.value);
    }
    return Array.from(totals.entries()).map(([type, value]) => ({ type, value }));
  };

  // Collect all unique bonus types across selected sets (pieces + conjunto)
  const totalBonusesPerSet = useMemo(() => {
    return new Map(results.map((r) => [r.set.id, getTotalBonuses(r.set)]));
  }, [results]);

  const allBonusTypes = useMemo(() => {
    const types = new Set<string>();
    for (const bonuses of totalBonusesPerSet.values()) {
      for (const b of bonuses) types.add(b.type);
    }
    return Array.from(types);
  }, [totalBonusesPerSet]);

  const getBonusValue = (bonuses: ArmorBonus[], type: string) => {
    const b = bonuses.find((x) => x.type === type);
    return b ? b.value : 0;
  };

  return (
    <div className="space-y-4">
      {/* Protection comparison table */}
      <Card title={t('Protección por tipo de daño')}>
        <div className="overflow-x-auto">
          <table className="w-full text-base">
            <thead>
              <tr className="border-b border-zinc-800 text-sm text-zinc-400 text-left">
                <th className="py-2 px-2">{t("Set")}</th>
                {ALL_DAMAGE_TYPES.map((dt) => (
                  <th key={dt} className="py-2 px-2 text-right">{t(DAMAGE_TYPE_LABELS[dt])}</th>
                ))}
                <th className="py-2 px-2 text-right font-bold text-amber-500">{t("Total")}</th>
              </tr>
            </thead>
            <tbody>
              {results.map(({ set, prot, totalProt }) => {
                const isBest = totalProt === maxTotal && results.length > 1;
                return (
                  <tr key={set.id} className="border-b border-zinc-800/50">
                    <td className="py-2 px-2 text-zinc-100 max-w-48 truncate">{set.nombre}</td>
                    {ALL_DAMAGE_TYPES.map((dt) => {
                      const val = Math.round(prot.perType[dt] || 0);
                      const isTypeBest = val === Math.round(maxPerType[dt]) && results.length > 1;
                      return (
                        <td key={dt} className={`py-2 px-2 text-right tabular-nums ${isTypeBest ? 'text-green-400 font-medium' : 'text-zinc-200'}`}>
                          {val}
                        </td>
                      );
                    })}
                    <td className={`py-2 px-2 text-right tabular-nums font-bold ${isBest ? 'text-green-400' : 'text-amber-300'}`}>
                      {Math.round(totalProt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Bar charts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card title={t('Protección Total')}>
          <div className="space-y-2">
            {[...results]
              .sort((a, b) => b.totalProt - a.totalProt)
              .map(({ set, totalProt }) => (
                <div key={set.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-zinc-300 truncate mr-2">{set.nombre}</span>
                    <span className="text-amber-300 font-semibold">{Math.round(totalProt)}</span>
                  </div>
                  <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-600 rounded-full transition-all"
                      style={{ width: `${(totalProt / maxTotal) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </Card>

        {allBonusTypes.length > 0 && (
          <Card title={t("Bonus Totales")}>
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead>
                  <tr className="border-b border-zinc-800 text-sm text-zinc-400 text-left">
                    <th className="py-1 px-2">{t("Set")}</th>
                    {allBonusTypes.map((dt) => (
                      <th key={dt} className="py-1 px-2 text-right">{ARMOR_BONUS_LABELS[dt as keyof typeof ARMOR_BONUS_LABELS] ?? dt}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map(({ set }) => {
                    const bonuses = totalBonusesPerSet.get(set.id) || [];
                    return (
                      <tr key={set.id} className="border-b border-zinc-800/50">
                        <td className="py-1 px-2 text-zinc-100 truncate max-w-32">{set.nombre}</td>
                        {allBonusTypes.map((dt) => {
                          const val = getBonusValue(bonuses, dt);
                          return (
                            <td key={dt} className={`py-1 px-2 text-right tabular-nums ${val > 0 ? 'text-amber-300' : 'text-zinc-500'}`}>
                              {val > 0 ? `+${val}` : '-'}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      {/* Per damage type bars */}
      <Card title={t('Protección por tipo')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_DAMAGE_TYPES.map((dt) => (
            <div key={dt}>
              <p className="text-sm text-zinc-400 mb-2">{t(DAMAGE_TYPE_LABELS[dt])}</p>
              <div className="space-y-1.5">
                {[...results]
                  .sort((a, b) => (b.prot.perType[dt] || 0) - (a.prot.perType[dt] || 0))
                  .map(({ set, prot }) => {
                    const val = Math.round(prot.perType[dt] || 0);
                    return (
                      <div key={set.id}>
                        <div className="flex justify-between text-sm mb-0.5">
                          <span className="text-zinc-300 truncate mr-2">{set.nombre}</span>
                          <span className="text-zinc-200 font-medium">{val}</span>
                        </div>
                        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-cyan-600 rounded-full transition-all"
                            style={{ width: `${maxPerType[dt] > 0 ? (val / maxPerType[dt]) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
