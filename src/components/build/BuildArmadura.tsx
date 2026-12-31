'use client';

import { useMemo, useState } from 'react';
import { useCharacter } from '@/hooks/useCharacter';
import { useArmor } from '@/hooks/useArmor';
import { useActiveArmorPreset } from '@/hooks/useActiveArmorPreset';
import { filterArmorForSubclase } from '@/lib/engine/armor';
import { ARMOR_CLASSES, ALL_DAMAGE_TYPES, DAMAGE_TYPE_LABELS, armorSlotsFor, claseDe, PROTECTION_QUALITY_OPTIONS } from '@/lib/engine/constants';
import { Card } from '@/components/ui/Card';
import { QUALITY_STYLES } from '@/components/armor/ArmorPieceSummary';
import { DamageIcon } from '@/components/icons/StatIcons';
import { useT } from '@/i18n/I18nProvider';
import type { ArmorSlot, ProtectionQuality } from '@/types/armor';
import { ArmorPresetPicker } from './ArmorPresetPicker';
import { ArmorPieceCard } from './ArmorPieceCard';
import { ArmorTotals } from './ArmorTotals';
import { ArmorModifiersForm } from './ArmorModifiersForm';

export function BuildArmadura() {
  const t = useT();
  const { character } = useCharacter();
  const { armorSet: storedArmorSet, updateSlot, updateSet, loadPieces, clearSlot, clearAll } = useArmor();
  const { activePreset, setActivePresetId } = useActiveArmorPreset();

  // Piezas con el formulario abierto; el resto se muestra como resumen
  const [editing, setEditing] = useState<Set<ArmorSlot>>(new Set());
  const setSlotEditing = (slot: ArmorSlot, open: boolean) => setEditing((prev) => {
    const next = new Set(prev);
    if (open) next.add(slot); else next.delete(slot);
    return next;
  });

  const clase = claseDe(character.subclase);
  const slots = armorSlotsFor(clase, character.subclase);
  // Ignora piezas que la subclase no usa (ej. escudo guardado de cuando era Caballero)
  const armorSet = useMemo(() => filterArmorForSubclase(storedArmorSet, character.subclase), [storedArmorSet, character.subclase]);
  const armorClass = ARMOR_CLASSES[character.subclase];
  // Piezas cargadas de verdad: con PBA
  const loaded = slots.map((s) => armorSet.pieces[s]).filter((p): p is NonNullable<typeof p> => !!p && p.pba > 0);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-4">
        <p className="text-sm text-zinc-400">
          {t(clase)} — {t('{n} piezas configuradas', { n: loaded.length })} | {t('Clase de Armadura:')} {armorClass}
        </p>
        <button
          onClick={() => { clearAll(); setActivePresetId(''); }}
          className="text-sm text-red-400 hover:text-red-200 hover:bg-red-400/10 px-2 py-1 rounded transition-colors"
          title={t("Borrar todas las piezas y modificadores")}
        >
          {t("Limpiar armadura")}
        </button>
      </div>

      <ArmorPresetPicker
        armorSet={armorSet}
        activePreset={activePreset}
        onLoad={(pieces, id) => { loadPieces(pieces); setActivePresetId(id); setEditing(new Set()); }}
      />

      {/* Referencia de siglas */}
      <Card className="mb-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          <div><span className="text-amber-300 font-semibold">{t("PBA")}</span> <span className="text-zinc-400">{t('— Puntos Base de Armadura. Valor base mostrado en el tooltip del ítem.')}</span></div>
          <div><span className="text-amber-300 font-semibold">{t("BCMT")}</span> <span className="text-zinc-400">{t("— Bonus Calidad-Material-Tipo. Valor \"(+X)\" junto al PBA.")}</span></div>
        </div>
      </Card>

      {/* Calidad para todas las piezas a la vez */}
      {loaded.length > 0 && (
        <Card className="mb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-2">
            <span className="text-sm font-medium text-zinc-200">{t("Calidad para todas las piezas")}</span>
            <span className="text-sm text-zinc-400">{t("Cambia ese tipo en todas las piezas cargadas a la vez.")}</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {ALL_DAMAGE_TYPES.map((dt) => {
              const qualities = new Set(loaded.map((p) => p.protectionFactors[dt] || 'Normal'));
              const shared = qualities.size === 1 ? [...qualities][0] : '';
              return (
                <label key={dt} className="flex flex-col gap-0.5">
                  <span className="text-sm text-zinc-400"><DamageIcon type={dt} /> {t(DAMAGE_TYPE_LABELS[dt])}</span>
                  <select
                    value={shared}
                    onChange={(e) => {
                      const val = e.target.value as ProtectionQuality;
                      for (const p of loaded) updateSlot(p.slot, { protectionFactors: { ...p.protectionFactors, [dt]: val } });
                    }}
                    className={`w-full rounded border px-1.5 py-1 text-sm focus:outline-none focus:border-amber-500 ${shared ? QUALITY_STYLES[shared] : 'bg-zinc-800 border-zinc-700 text-zinc-300'}`}
                  >
                    {!shared && <option value="" disabled>{t("Mixta")}</option>}
                    {PROTECTION_QUALITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100">{opt.label}</option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
        </Card>
      )}

      {/* Armor slot cards */}
      <div className="grid gap-4 sm:grid-cols-2 mb-4">
        {slots.map((slot) => (
          <ArmorPieceCard
            key={slot}
            slot={slot}
            clase={clase}
            piece={armorSet.pieces[slot]}
            preset={activePreset}
            isEditing={editing.has(slot)}
            onEditing={(open) => setSlotEditing(slot, open)}
            onChange={(patch) => updateSlot(slot, patch)}
            onClear={() => clearSlot(slot)}
          />
        ))}
      </div>

      <ArmorTotals armorSet={armorSet} activePreset={activePreset} />
      <ArmorModifiersForm armorSet={armorSet} updateSet={updateSet} />
    </div>
  );
}
