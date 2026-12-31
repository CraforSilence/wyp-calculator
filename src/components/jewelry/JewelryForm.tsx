'use client';

import { bonusSelectOptions } from '@/lib/bonusDisplay';
import { BonusIcon } from '@/components/icons/StatIcons';
import { IconSelect } from '@/components/ui/IconSelect';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { JEWELRY_BONUS_TYPES, JEWELRY_BONUS_LABELS, JEWELRY_MAX_BONUSES } from '@/lib/engine/constants';
import type { JewelryItem, JewelryItemSlot, JewelryBonusType, JewelryBonus } from '@/types/jewelry';
import { useT } from '@/i18n/I18nProvider';

const MAX_BONUSES = JEWELRY_MAX_BONUSES;

const SLOT_OPTIONS: { value: string; label: string }[] = [
  { value: 'anillo', label: 'Anillo' },
  { value: 'amuleto', label: 'Amuleto' },
];

interface JewelryFormProps {
  onSave: (item: Omit<JewelryItem, 'id' | 'createdAt'>) => void;
  editingItem?: JewelryItem | null;
  onCancel?: () => void;
}

export function JewelryForm({ onSave, editingItem, onCancel }: JewelryFormProps) {
  const t = useT();
  const [nombre, setNombre] = useState(editingItem?.nombre ?? '');
  const [slot, setSlot] = useState<JewelryItemSlot>(editingItem?.slot ?? 'anillo');
  const [bonuses, setBonuses] = useState<JewelryBonus[]>(editingItem?.bonuses ?? []);
  const [notas, setNotas] = useState(editingItem?.notas ?? '');

  const usedTypes = bonuses.map((b) => b.type);

  const handleAddBonus = () => {
    const available = JEWELRY_BONUS_TYPES.find((dt) => !usedTypes.includes(dt));
    if (available && bonuses.length < MAX_BONUSES) {
      setBonuses([...bonuses, { type: available, value: 0 }]);
    }
  };

  const handleRemoveBonus = (idx: number) => {
    setBonuses(bonuses.filter((_, i) => i !== idx));
  };

  const handleUpdateBonus = (idx: number, field: 'type' | 'value', val: string | number) => {
    const updated = [...bonuses];
    if (field === 'type') {
      updated[idx] = { ...updated[idx], type: val as JewelryBonusType };
    } else {
      updated[idx] = { ...updated[idx], value: Number(val) };
    }
    setBonuses(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    onSave({
      nombre: nombre.trim(),
      slot,
      bonuses: bonuses.filter((b) => b.value > 0),
      notas: notas.trim(),
      isDefault: editingItem?.isDefault ?? false,
    });
  };

  return (
    <Card title={editingItem ? t("Editar joya") : t("Nueva joya")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label={t("Nombre")}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={t("Ej: Anillo de Fuego +10")}
              required
            />
          </div>
          <Select
            label={t("Tipo")}
            value={slot}
            onChange={(e) => setSlot(e.target.value as JewelryItemSlot)}
            options={SLOT_OPTIONS}
          />
        </div>

        <div>
          <p className="text-sm text-zinc-300 font-medium mb-2">{t('Bonus')} ({bonuses.length}/{MAX_BONUSES})</p>
          <div className="flex flex-col gap-2">
            {bonuses.map((bonus, idx) => {
              const availableTypes = JEWELRY_BONUS_TYPES.filter(
                (dt) => dt === bonus.type || !usedTypes.includes(dt)
              );
              return (
                <div key={idx} className="flex items-end gap-2">
                  <div className="flex-1">
                    <IconSelect
                      value={bonus.type}
                      renderIcon={(v) => <BonusIcon bonus={v} />}
                      onChange={(v) => handleUpdateBonus(idx, 'type', v)}
                      options={bonusSelectOptions(availableTypes, (t) => JEWELRY_BONUS_LABELS[t as JewelryBonusType])}
                    />
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      min={0}
                      max={999}
                      value={bonus.value}
                      onChange={(e) => handleUpdateBonus(idx, 'value', e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveBonus(idx)}
                    className="px-2 py-1.5 text-base text-red-400 hover:text-red-200 hover:bg-red-400/10 rounded transition-colors"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
            {bonuses.length < MAX_BONUSES && (
              <button
                type="button"
                onClick={handleAddBonus}
                className="text-base text-amber-300 hover:text-amber-300 py-1 transition-colors text-left"
              >
                {t("+ Agregar bonus")}
              </button>
            )}
          </div>
        </div>

        <Input
          label={t("Notas")}
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          placeholder={t("Opcional")}
        />

        <div className="flex gap-2 pt-2">
          <Button type="submit">{editingItem ? t("Guardar") : t("Crear")}</Button>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>{t("Cancelar")}</Button>
          )}
        </div>
      </form>
    </Card>
  );
}
