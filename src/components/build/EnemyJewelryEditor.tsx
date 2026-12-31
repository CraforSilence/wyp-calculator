'use client';

import { bonusSelectOptions, bonusName, bonusValue } from '@/lib/bonusDisplay';
import { BonusIcon } from '@/components/icons/StatIcons';
import { IconSelect } from '@/components/ui/IconSelect';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { JEWELRY_BONUS_TYPES, JEWELRY_BONUS_LABELS, JEWELRY_BONUS_CATEGORIES, JEWELRY_MAX_BONUSES } from '@/lib/engine/constants';
import { useJewelryItems } from '@/hooks/useJewelryItems';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { JewelryPresetSelect, JewelrySlotIcon, jewelryPresetsFor } from '@/components/jewelry/JewelryPresetSelect';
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
  const { items: savedItems } = useJewelryItems();
  // Última joya elegida en cada pieza del enemigo (desempata joyas con los mismos bonus)
  const [chosen, setChosen] = useLocalStorage<Partial<Record<JewelrySlot, string>>>('regnum-sim-enemy-jewelry-chosen', {});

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
    <div className="@container space-y-3">
      {/* Jewelry slots */}
      <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @5xl:grid-cols-3">
        {(['anillo1', 'anillo2', 'amuleto'] as JewelrySlot[]).map((slot) => {
          const piece = jewelry[slot];
          const usedTypes = piece.bonuses.map((b) => b.type);
          const { presets, equipped } = jewelryPresetsFor(savedItems, slot, piece.bonuses, chosen[slot]);

          return (
            <Card key={slot} title={
              <span className="flex items-center gap-2">
                <JewelrySlotIcon slot={slot} equipped={equipped} alt={t(SLOT_LABELS[slot])} />
                <span className="flex flex-col">
                  {t(SLOT_LABELS[slot])}
                  {equipped && <span className="text-sm font-normal text-zinc-400">{equipped.nombre}</span>}
                </span>
              </span>
            }>
              <div className="flex flex-col gap-2">
                <JewelryPresetSelect
                  slot={slot}
                  presets={presets}
                  equippedId={equipped?.id}
                  onPick={(found) => {
                    onUpdate({ ...jewelry, [slot]: { ...piece, bonuses: found.bonuses.map((b) => ({ ...b })) } });
                    setChosen((prev) => ({ ...prev, [slot]: found.id }));
                  }}
                />
                {piece.bonuses.map((bonus, idx) => {
                  const availableTypes = JEWELRY_BONUS_TYPES.filter(
                    (dt) => dt === bonus.type || !usedTypes.includes(dt)
                  );
                  const typeOptions = bonusSelectOptions(availableTypes, (t) => JEWELRY_BONUS_LABELS[t as JewelryBonusType]);

                  return (
                    <div key={idx} className="flex items-end gap-2">
                      <div className="min-w-0 flex-1">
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
                      <div className="w-20 shrink-0 [&_input]:w-full">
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
                        <span className="text-zinc-300">{bonusName(t(JEWELRY_BONUS_LABELS[dt]))}</span>{' '}
                        <span className="text-red-400 font-semibold">{bonusValue(JEWELRY_BONUS_LABELS[dt], totals[dt] ?? 0)}</span>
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
