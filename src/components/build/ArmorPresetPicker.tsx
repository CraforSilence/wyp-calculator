'use client';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { IconSelect } from '@/components/ui/IconSelect';
import { ArmorSetIcon } from '@/components/icons/ArmorSetIcon';
import { armorSetOptions } from '@/components/armor/armorSetOptions';
import { filterArmorForSubclase, isEmptyArmorPiece } from '@/lib/engine/armor';
import { claseDe } from '@/lib/engine/constants';
import { baseSetsFor } from '@/lib/armorPreset';
import { DEFAULT_ARMOR_SETS } from '@/data/default-armor';
import { useArmorSets } from '@/hooks/useArmorSets';
import { useCharacter } from '@/hooks/useCharacter';
import { useT } from '@/i18n/I18nProvider';
import type { ArmorSet, CatalogArmorSet } from '@/types/armor';

interface ArmorPresetPickerProps {
  /** Armadura puesta, ya sin las piezas que la subclase no usa */
  armorSet: ArmorSet;
  activePreset: CatalogArmorSet | null;
  onLoad: (pieces: ArmorSet['pieces'], presetId: string) => void;
}

/** "Precargar set de armadura": los sets propios y los base que puede usar la subclase. */
export function ArmorPresetPicker({ armorSet, activePreset, onLoad }: ArmorPresetPickerProps) {
  const t = useT();
  const { character } = useCharacter();
  const { sets: savedSets } = useArmorSets();
  const clase = claseDe(character.subclase);
  const customOptions = savedSets.filter((s) => !s.isDefault && s.clase === clase && (!s.subclase || s.subclase === character.subclase));
  const presetOptions = [...customOptions, ...baseSetsFor(character.subclase).map((d) => ({ ...d, isDefault: true }))];
  if (presetOptions.length === 0) return null;

  return (
    <Card className="mb-4">
      <label className="text-sm text-zinc-300 font-medium mb-1 block">{t("Precargar set de armadura")}</label>
      {/* Cada set con su pechera o túnica y el borde de su familia; los base agrupados por familia */}
      <IconSelect
        value={activePreset?.id || ''}
        onChange={(id) => {
          const found = savedSets.find((s) => s.id === id)
            || DEFAULT_ARMOR_SETS.find((s) => s.id === id);
          if (found) {
            // Cada pieza se lleva la rareza del set, salvo que tenga una propia
            const presetPieces = filterArmorForSubclase(found, character.subclase).pieces;
            // Las piezas guardadas vacías (ej. el escudo vacío de un Dragón editado) no cuentan
            const withRareza = Object.fromEntries(
              Object.entries(presetPieces)
                .filter(([, p]) => !isEmptyArmorPiece(p))
                .map(([k, p]) => [k, p && { ...p, rareza: p.rareza ?? found.rareza }]),
            ) as typeof presetPieces;
            // Si el set no trae escudo o brazalete (ej. Dragón) y la subclase lo usa, se conserva el que ya tenías
            const kept = Object.fromEntries((['escudo', 'brazalete'] as const).flatMap((slot) => {
              const own = armorSet.pieces[slot];
              if (withRareza[slot] || !own) return [];
              const allowed = filterArmorForSubclase({ pieces: { [slot]: own } }, character.subclase).pieces[slot];
              return allowed ? [[slot, allowed]] : [];
            }));
            onLoad({ ...withRareza, ...kept }, found.id);
          }
        }}
        renderIcon={(id) => {
          const set = presetOptions.find((o) => o.id === id);
          return set ? <ArmorSetIcon set={set} className="w-[1.25em] h-[1.25em] p-px! border!" /> : null;
        }}
        options={[
          { value: '', label: t('Elegir set para cargar...') },
          ...armorSetOptions(presetOptions),
        ]}
        className="w-full"
      />
      {activePreset?.rareza === 'Artesano' && (
        <p className="text-sm text-zinc-400 mt-1.5">
          <Badge variant="info" className="mr-1.5">{t("Artesano")}</Badge>
          {t('Los bonus de cada pieza vienen fijos con el set; solo podés ajustar PBA, calidades y mejoras.')}
        </p>
      )}
    </Card>
  );
}
