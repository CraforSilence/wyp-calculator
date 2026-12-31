'use client';

import { Input } from '@/components/ui/Input';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { ArmorModifiersSection } from '@/components/armor/ArmorModifiersSection';
import { ALL_DAMAGE_TYPES, DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import { useT } from '@/i18n/I18nProvider';
import type { ArmorSet } from '@/types/armor';

/** Modificadores de la armadura del Build por habilidades activas: %, resistencias, reducciones y barrera. */
export function ArmorModifiersForm({ armorSet, updateSet }: { armorSet: ArmorSet; updateSet: (patch: Partial<Omit<ArmorSet, 'pieces'>>) => void }) {
  const t = useT();
  return (
    <ArmorModifiersSection title={t("Modificadores (habilidades activas)")} armorSet={armorSet}>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-4 mt-3">
        <div><span className="text-amber-300 font-semibold">{t("Armadura %")}</span> <span className="text-zinc-400">{t("— Bonus porcentual global de habilidades/buffs a toda la armadura.")}</span></div>
        <div><span className="text-amber-300 font-semibold">{t("FP")}</span> <span className="text-zinc-400">{t('— Factor de Protección. Calidad de la pieza contra cada tipo de daño.')}</span></div>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <Input
            label={t("Armadura %")}
            tooltip={t("Bonus porcentual global de habilidades/buffs")}
            type="number"
            min={0}
            max={100}
            value={armorSet.bonusArmaduraPct}
            onChange={(e) => updateSet({ bonusArmaduraPct: Number(e.target.value) })}
          />
          <Input
            label={t('Resistencia Física %')}
            tooltip={t('Reducción porcentual general a TODO el daño físico, después de la armadura.')}
            type="number"
            min={0}
            max={100}
            value={armorSet.generalResistance.fisico}
            onChange={(e) => updateSet({ generalResistance: { ...armorSet.generalResistance, fisico: Number(e.target.value) } })}
          />
          <Input
            label={t('Resistencia Mágica %')}
            tooltip={t('Reducción porcentual general a TODO el daño mágico, después de la armadura.')}
            type="number"
            min={0}
            max={100}
            value={armorSet.generalResistance.magico}
            onChange={(e) => updateSet({ generalResistance: { ...armorSet.generalResistance, magico: Number(e.target.value) } })}
          />
        </div>

        <div>
          <span className="text-sm font-medium text-zinc-300 block mb-2">{t("Resistencia por Tipo %")} <HelpPopover text={t('Reducción porcentual específica por tipo de daño. Se aplica después de la protección de armadura.')} /></span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {ALL_DAMAGE_TYPES.map((dt) => (
              <Input
                key={dt}
                label={t(DAMAGE_TYPE_LABELS[dt])}
                type="number"
                min={0}
                max={100}
                value={armorSet.typeResistance[dt] || 0}
                onChange={(e) => updateSet({ typeResistance: { ...armorSet.typeResistance, [dt]: Number(e.target.value) } })}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t('Reducción Melee %')}
            tooltip={t('Reduce el daño final de ataques cuerpo a cuerpo (espadas, mazas, hachas, etc.).')}
            type="number"
            min={0}
            max={100}
            value={armorSet.meleeDmgReductionPct}
            onChange={(e) => updateSet({ meleeDmgReductionPct: Number(e.target.value) })}
          />
          <Input
            label={t('Reducción Rango %')}
            tooltip={t('Reduce el daño final de ataques a distancia (arcos, báculos, etc.).')}
            type="number"
            min={0}
            max={100}
            value={armorSet.rangedDmgReductionPct}
            onChange={(e) => updateSet({ rangedDmgReductionPct: Number(e.target.value) })}
          />
        </div>

        <div>
          <span className="text-sm font-medium text-zinc-300 block mb-2">{t('Barrera Mágica por Tipo')} <HelpPopover text={t('Puntos de barrera mágica que absorben daño de ese tipo antes de que llegue a tu vida. Se consumen con cada golpe.')} /></span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {ALL_DAMAGE_TYPES.map((dt) => (
              <Input
                key={dt}
                label={t(DAMAGE_TYPE_LABELS[dt])}
                type="number"
                min={0}
                value={armorSet.barrierPoints[dt] || 0}
                onChange={(e) => updateSet({ barrierPoints: { ...armorSet.barrierPoints, [dt]: Number(e.target.value) } })}
              />
            ))}
          </div>
        </div>
      </div>
    </ArmorModifiersSection>
  );
}
