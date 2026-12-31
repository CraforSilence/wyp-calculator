'use client';

import { Button } from '@/components/ui/Button';
import { IconSelect } from '@/components/ui/IconSelect';
import { Input } from '@/components/ui/Input';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { DamageIcon } from '@/components/icons/StatIcons';
import { SlotEditor, muescaValueInput } from './SlotEditor';
import { bonusSelectOptions } from '@/lib/bonusDisplay';
import { ALL_DAMAGE_TYPES, DAMAGE_TYPE_LABELS, MUESCA_TYPES, MUESCA_TYPE_LABELS, RAREZA_SLOTS, bonusOptionsForRareza } from '@/lib/engine/constants';
import { EMPTY_DAMAGE_ROW, WEAPON_BONUS_TYPES, type BonusRow, type DamageRow, type MuescaRow } from '@/lib/weaponRows';
import { useT } from '@/i18n/I18nProvider';
import type { DamageTypeName, MuescaType, Rareza } from '@/types/weapon';

interface WeaponRowsFieldsProps {
  rareza: Rareza;
  damageRows: DamageRow[];
  onDamageRows: (rows: DamageRow[]) => void;
  muescaRows: MuescaRow[];
  onMuescaRows: (rows: MuescaRow[]) => void;
  bonusRows: BonusRow[];
  onBonusRows: (rows: BonusRow[]) => void;
  /** Explica cada parte con ayudas (en el Build). */
  help?: boolean;
}

/** Daño base, muescas y bonus de un arma: lo mismo en /armas y en el Build. */
export function WeaponRowsFields({ rareza, damageRows, onDamageRows, muescaRows, onMuescaRows, bonusRows, onBonusRows, help = false }: WeaponRowsFieldsProps) {
  const t = useT();
  const slots = RAREZA_SLOTS[rareza];
  const updateDamage = (i: number, patch: Partial<DamageRow>) =>
    onDamageRows(damageRows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 @3xl:grid-cols-2">
      {/* Izquierda: daño base y muescas */}
      <div className="space-y-5">
        <section>
          <SectionHeader title={t("Daño Base")} help={help ? t('Daño nominal del arma visible en el tooltip del juego. Poné el tipo de daño y los valores mínimo y máximo.') : undefined}>
            {damageRows.length < 6 && (
              <button type="button" onClick={() => onDamageRows([...damageRows, EMPTY_DAMAGE_ROW])}
                className="text-sm text-amber-300 hover:text-amber-300">{t("+ Tipo")}</button>
            )}
          </SectionHeader>
          <div className="space-y-2">
            {damageRows.map((row, i) => (
              <div key={i} className="flex gap-2 items-center">
                <div className="flex-1 min-w-0">
                  <IconSelect tooltip={help ? t('Tipo de daño (Punzante, Cortante, Fuego, etc.)') : undefined} value={row.tipo} onChange={(v) => updateDamage(i, { tipo: v as DamageTypeName })}
                    options={ALL_DAMAGE_TYPES.map((dt) => ({ value: dt, label: DAMAGE_TYPE_LABELS[dt] }))}
                    renderIcon={(v) => <DamageIcon type={v as DamageTypeName} />} className="w-full" />
                </div>
                <Input tooltip={help ? t('Daño mínimo del arma para este tipo') : undefined} type="number" placeholder={t('Mín')} value={row.min || ''} onChange={(e) => updateDamage(i, { min: Number(e.target.value) })} className="w-16 sm:w-20" />
                <span className="text-zinc-500">–</span>
                <Input tooltip={help ? t('Daño máximo del arma para este tipo') : undefined} type="number" placeholder={t('Máx')} value={row.max || ''} onChange={(e) => updateDamage(i, { max: Number(e.target.value) })} className="w-16 sm:w-20" />
                <span className="w-7 shrink-0">
                  {damageRows.length > 1 && (
                    <Button size="sm" variant="danger-ghost" onClick={() => onDamageRows(damageRows.filter((_, j) => j !== i))} title={t("Quitar")}>x</Button>
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Muescas: 1, salvo las Arcanas que tienen 2 */}
        <section>
          <SectionHeader title={t("Muescas")} help={help ? t('Gemas incrustadas en el arma. Las de daño agregan daño especial que solo reduce el Factor de Protección (FP), no la armadura completa. Las de Vel. Ataque / Vel. Invocación agregan % de velocidad. Las Arcanas y las Artesano tienen 2 muescas.') : undefined}>
            <span className="text-sm text-zinc-400">{slots.muescas} {slots.muescas === 1 ? t("muesca") : t("muescas")}</span>
          </SectionHeader>
          <SlotEditor
            rows={muescaRows}
            max={slots.muescas}
            options={bonusSelectOptions(MUESCA_TYPES, (t) => MUESCA_TYPE_LABELS[t as MuescaType])}
            onChange={(rows) => onMuescaRows(rows as MuescaRow[])}
            valueInput={muescaValueInput}
            selectTooltip={help ? t('Tipo de la gema: daño o velocidad') : undefined}
            noun={{ one: 'muesca', many: 'muescas' }}
            limitLabel={t('Un arma {rareza}', { rareza: t(rareza) })}
            valueWidthClass="w-16 sm:w-20"
          />
        </section>
      </div>

      {/* Derecha: bonus (la cantidad de slots depende de la rareza) */}
      <section>
        <SectionHeader title={t("Bonus")} help={help ? t('Modificadores adicionales del arma: atributos, crítico, velocidad de ataque y daño extra por tipo. Se ven en el tooltip del arma. La cantidad de slots depende de la rareza.') : undefined}>
          <span className="text-sm text-zinc-400">{slots.bonus} {slots.bonus === 1 ? t("slot") : t("slots")}</span>
        </SectionHeader>
        <SlotEditor
          rows={bonusRows}
          max={slots.bonus}
          options={bonusSelectOptions(bonusOptionsForRareza(rareza, WEAPON_BONUS_TYPES).map((o) => o.value))}
          onChange={onBonusRows}
          selectTooltip={help ? t('Tipo de bonus (atributo, crítico, velocidad, daño extra, etc.)') : undefined}
          noun={{ one: 'bonus', many: 'bonus' }}
          limitLabel={t('Un arma {rareza}', { rareza: t(rareza) })}
          valueWidthClass="w-16 sm:w-20"
        />
      </section>
    </div>
  );
}
