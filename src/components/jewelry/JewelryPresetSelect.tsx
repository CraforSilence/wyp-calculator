'use client';

import { IconSelect } from '@/components/ui/IconSelect';
import { JEWELRY_ICONS } from '@/lib/engine/constants';
import { jewelSourceName } from '@/data/craft-jewelry';
import type { JewelryBonus, JewelryItem, JewelrySlot } from '@/types/jewelry';
import { useT } from '@/i18n/I18nProvider';

/** Mismos bonus sin importar el orden: así se reconoce qué joya guardada está puesta. */
export const sameBonuses = (a: JewelryBonus[], b: JewelryBonus[]) => {
  const key = (l: JewelryBonus[]) => l.map((x) => `${x.type}:${x.value}`).sort().join('|');
  return a.length > 0 && key(a) === key(b);
};

/** Grupo del desplegable: las propias juntas las Warmaster por reino (sale de las notas) y el resto por jefe, evento o mercader. */
const presetGroup = (it: JewelryItem) =>
  !it.isDefault ? 'Mis joyas' : jewelSourceName(it.id) ?? `Warmaster · ${it.notas.match(/\((Alsius|Syrtis|Ignis)\)/)?.[1] ?? 'Otras'}`;

/**
 * Joyas guardadas (las tuyas y las precargadas, de useJewelryItems) que van en una pieza, y cuál está puesta según sus bonus.
 * `chosenId` desempata cuando dos joyas tienen los mismos bonus.
 */
export function jewelryPresetsFor(items: JewelryItem[], slot: JewelrySlot, bonuses: JewelryBonus[], chosenId?: string) {
  const presets = items.filter((it) => it.slot === (slot === 'amuleto' ? 'amuleto' : 'anillo'));
  const matches = presets.filter((it) => sameBonuses(bonuses, it.bonuses));
  const equipped = matches.find((it) => it.id === chosenId) ?? matches[0];
  return { presets, equipped };
}

/** Desplegable para copiar los bonus de una joya guardada en una pieza. */
export function JewelryPresetSelect({ slot, presets, equippedId, onPick, className = 'w-full text-sm' }: {
  slot: JewelrySlot;
  presets: JewelryItem[];
  equippedId?: string;
  onPick: (item: JewelryItem) => void;
  className?: string;
}) {
  const t = useT();
  const generic = JEWELRY_ICONS[slot];
  const iconOf = (id: string) => presets.find((it) => it.id === id)?.icon ?? generic;
  if (presets.length === 0) return null;
  return (
    <IconSelect
      value={equippedId ?? ''}
      onChange={(id) => {
        const found = presets.find((it) => it.id === id);
        if (found) onPick(found);
      }}
      tooltip={t("Copia los bonus de una joya guardada en /joyeria")}
      renderIcon={(id) => {
        const photo = id && iconOf(id) !== generic;
        return <img src={iconOf(id)} alt="" className={photo ? 'w-[1.3em] h-[1.3em] object-contain' : 'w-[1.2em] h-[1.2em] object-contain'} />;
      }}
      options={[
        { value: '', label: t('Precargar desde Mis joyas...') },
        ...[...presets]
          .sort((x, y) => Number(x.isDefault) - Number(y.isDefault))
          .map((it) => ({ value: it.id, label: it.nombre, group: presetGroup(it) })),
      ]}
      className={className}
    />
  );
}

/** Ícono de la pieza: la miniatura del juego de la joya puesta (ya trae marco) o el genérico en nuestro recuadro. */
export function JewelrySlotIcon({ slot, equipped, alt }: { slot: JewelrySlot; equipped?: JewelryItem; alt: string }) {
  return equipped?.icon
    ? <img src={equipped.icon} alt={alt} className="w-10 h-10 object-contain" />
    : <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-zinc-700 bg-zinc-800 p-1"><img src={JEWELRY_ICONS[slot]} alt={alt} className="w-full h-full object-contain" /></span>;
}
