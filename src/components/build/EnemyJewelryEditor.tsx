'use client';

import { bonusSelectOptions } from '@/lib/bonusDisplay';
import { BonusIcon } from '@/components/icons/StatIcons';
import { IconSelect } from '@/components/ui/IconSelect';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { JEWELRY_BONUS_TYPES, JEWELRY_BONUS_LABELS, JEWELRY_BONUS_CATEGORIES, JEWELRY_ICONS, JEWELRY_MAX_BONUSES } from '@/lib/engine/constants';
import { JEWELRY_PRESETS } from '@/data/jewelry-presets';
import { aggregateJewelryBonuses } from '@/hooks/useJewelry';
import type { JewelrySet, JewelrySlot, JewelryBonusType, JewelryBonus } from '@/types/jewelry';
import { useT } from '@/i18n/I18nProvider';

const SLOT_LABELS: Record<JewelrySlot, string> = {
  anillo1: 'Anillo 1',
  anillo2: 'Anillo 2',
  amuleto: 'Amuleto',
};

const MAX_BONUSES = JEWELRY_MAX_BONUSES;

interface EnemyJewelryEditorProps {
  jewelry: JewelrySet;
  onUpdate: (jewelry: JewelrySet) => void;
}

export function EnemyJewelryEditor({ jewelry, onUpdate }: EnemyJewelryEditorProps) {
  const t = useT();
  const totals = aggregateJewelryBonuses(jewelry);

  const addBonus = (slot: JewelrySlot) => {
    const piece = jewelry[slot];
    if (piece.bonuses.length >= MAX_BONUSES) return;
    const usedTypes = piece.bonuses.map((b) => b.type);
    const available = JEWELRY_BONUS_TYPES.find((dt) => !usedTypes.includes(dt));
    if (!available) return;
    onUpdate({
      ...jewelry,
      [slot]: { ...piece, bonuses: [...piece.bonuses, { type: available, value: 0 }] },
    });
  };

  const removeBonus = (slot: JewelrySlot, index: number) => {
    const piece = jewelry[slot];
    onUpdate({
      ...jewelry,
      [slot]: { ...piece, bonuses: piece.bonuses.filter((_, i) => i !== index) },
    });
  };

  const updateBonus = (slot: JewelrySlot, index: number, bonus: JewelryBonus) => {
    const piece = jewelry[slot];
    const newBonuses = [...piece.bonuses];
    newBonuses[index] = bonus;
    onUpdate({
      ...jewelry,
      [slot]: { ...piece, bonuses: newBonuses },
    });
  };

  return (
    <div className="space-y-3">
      {/* Preset selector */}
      {JEWELRY_PRESETS.length > 0 && (
        <div className="w-64">
          <Select
            label={t("Cargar precargado")}
            value=""
            onChange={(e) => {
              const preset = JEWELRY_PRESETS.find((p) => p.id === e.target.value);
              if (preset) onUpdate(preset.jewelry);
            }}
            options={[
              { value: '', label: 'Seleccionar...' },
              ...JEWELRY_PRESETS.map((p) => ({ value: p.id, label: p.nombre })),
            ]}
          />
        </div>
      )}

      {/* Jewelry slots */}
      <div className="grid gap-4 md:grid-cols-3">
        {(['anillo1', 'anillo2', 'amuleto'] as JewelrySlot[]).map((slot) => {
          const piece = jewelry[slot];
          const usedTypes = piece.bonuses.map((b) => b.type);

          return (
            <Card key={slot} title={
              <span className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-zinc-700 bg-zinc-800 p-1"><img src={JEWELRY_ICONS[slot]} alt={t(SLOT_LABELS[slot])} className="w-full h-full object-contain" /></span>
                {t(SLOT_LABELS[slot])}
              </span>
            }>
              <div className="flex flex-col gap-2">
                {piece.bonuses.map((bonus, idx) => {
                  const availableTypes = JEWELRY_BONUS_TYPES.filter(
                    (dt) => dt === bonus.type || !usedTypes.includes(dt)
                  );
                  const typeOptions = bonusSelectOptions(availableTypes, (t) => JEWELRY_BONUS_LABELS[t as JewelryBonusType]);

                  return (
                    <div key={idx} className="flex items-end gap-2">
                      <div className="flex-1">
                        <IconSelect
                          label={idx === 0 ? t("Tipo") : undefined}
                          value={bonus.type}
                          renderIcon={(v) => <BonusIcon bonus={v} />}
                          onChange={(v) =>
                            updateBonus(slot, idx, {
                              type: v as JewelryBonusType,
                              value: bonus.value,
                            })
                          }
                          options={typeOptions}
                        />
                      </div>
                      <div className="w-24">
                        <Input
                          label={idx === 0 ? t("Valor") : undefined}
                          type="number"
                          min={0}
                          max={999}
                          value={bonus.value}
                          onChange={(e) =>
                            updateBonus(slot, idx, {
                              type: bonus.type,
                              value: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <button
                        onClick={() => removeBonus(slot, idx)}
                        className="px-2 py-1.5 text-base text-red-400 hover:text-red-200 hover:bg-red-400/10 rounded transition-colors"
                        title={t("Eliminar bonus")}
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}

                {piece.bonuses.length < MAX_BONUSES && (
                  <button
                    onClick={() => addBonus(slot)}
                    className="text-base text-amber-300 hover:text-amber-300 py-1 transition-colors text-left"
                  >
                    {t("+ Agregar bonus")}
                  </button>
                )}

                {piece.bonuses.length === 0 && (
                  <p className="text-sm text-zinc-400">{t("Sin bonus configurados")}</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Resumen */}
      {Object.keys(totals).length > 0 && (
        <Card title={t('Resumen joyería enemiga')}>
          <div className="flex flex-col gap-3">
            {Object.entries(JEWELRY_BONUS_CATEGORIES).map(([catName, catTypes]) => {
              const catEntries = catTypes.filter((dt) => totals[dt]);
              if (catEntries.length === 0) return null;
              return (
                <div key={catName}>
                  <p className="text-sm text-zinc-400 mb-1">{catName}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-base">
                    {catEntries.map((dt) => (
                      <div key={dt}>
                        <span className="text-zinc-300">{t(JEWELRY_BONUS_LABELS[dt])}:</span>{' '}
                        <span className="text-red-400 font-semibold">+{totals[dt]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
