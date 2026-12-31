'use client';

import {
  ARMOR_BONUS_LABELS, DAMAGE_TYPE_LABELS, ALL_DAMAGE_TYPES, ARMOR_SLOTS_POR_CLASE, ARMOR_SLOT_ICONS,
  ARMOR_SLOT_LABELS, ARMOR_SLOT_LABEL_OVERRIDES,
} from '@/lib/engine/constants';
import type { Clase } from '@/types/character';
import { Badge } from '@/components/ui/Badge';
import { CardActions } from '@/components/ui/CardActions';
import { BonusIcon, DamageIcon } from '@/components/icons/StatIcons';
import { getTotalBonuses, setForSubclass, setProtection, type ArmorSetTableProps } from './ArmorSetTable';
import { useT } from '@/i18n/I18nProvider';
import { bonusName, bonusValue } from '@/lib/bonusDisplay';
import { armorPieceIcon, armorSetIcon } from '@/lib/armorIcons';

/** Los mismos sets que ArmorSetTable, en tarjetas como las de Armas. */
export function ArmorSetCards({
  sets, armorClass, subclase, onView, onEdit, onDelete, onDuplicate, onShare,
  onReset, isModified, selectedIds, onToggleSelect,
}: ArmorSetTableProps) {
  const t = useT();
  if (sets.length === 0) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {sets.map((set) => {
        const setIcon = armorSetIcon(set.id);
        const modified = isModified?.(set.id) ?? false;
        const isSelected = selectedIds?.includes(set.id) ?? false;
        const { prot, totalProt } = setProtection(setForSubclass(set, subclase), armorClass);
        const pieces = setForSubclass(set, subclase).pieces;
        const pieceCount = Object.keys(pieces).length;
        const bonuses = getTotalBonuses(set, subclase);
        const needsSubclase = bonuses.length === 0 && !!set.bonusConjuntoPorSubclase && Object.keys(set.bonusConjuntoPorSubclase).length > 0;

        return (
          <div
            key={set.id}
            className={`min-w-0 bg-zinc-900 border rounded-lg p-3 sm:p-4 transition-colors ${
              isSelected ? 'border-amber-500/70 ring-1 ring-amber-500/30'
                : !set.isDefault ? 'border-amber-800/50 hover:border-amber-700/60'
                : modified ? 'border-yellow-800/50 hover:border-yellow-700/60'
                : 'border-zinc-800 hover:border-zinc-700'
            }`}
          >
            {/* Encabezado: ícono del set, nombre con la fila de piezas, y la barra de acciones */}
            <div className="flex flex-wrap items-start gap-2 sm:gap-3 mb-2 sm:mb-3">
              {setIcon ? (
                <img src={setIcon} alt="" className="shrink-0 w-10 h-10 rounded-md object-cover" loading="lazy" />
              ) : (
                <span className="inline-flex shrink-0 items-center justify-center w-10 h-10 rounded-md border border-zinc-700 bg-zinc-800 p-1">
                  <img src={set.clase === 'Mago' ? '/icons/tunica.svg' : '/icons/pechera.svg'} alt="" className="w-full h-full object-contain" />
                </span>
              )}
              <div className="min-w-[11rem] flex-1 sm:min-w-[12rem]">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-base font-semibold text-zinc-100 leading-tight" title={set.nombre}>{set.nombre}</h4>
                  {!set.isDefault && <Badge variant="info">{t("Propio")}</Badge>}
                  {modified && <Badge variant="damage">{t("Modificado")}</Badge>}
                </div>
                <div className="text-sm text-zinc-400 mt-0.5">
                  {t(set.clase)}{set.subclase && <> &middot; {t(set.subclase)}</>} &middot; {t('{n} piezas', { n: pieceCount })}
                </div>
                {/* Una miniatura por pieza, en el orden de la clase. En celular alcanza con la cantidad de piezas. */}
                <div className="mt-1.5 hidden sm:flex flex-wrap gap-1">
                  {ARMOR_SLOTS_POR_CLASE[set.clase as Clase].filter((slot) => pieces[slot]).map((slot) => {
                    const label = t(ARMOR_SLOT_LABEL_OVERRIDES[set.clase as Clase]?.[slot] ?? ARMOR_SLOT_LABELS[slot]);
                    const icon = armorPieceIcon(set.id, slot);
                    return icon ? (
                      <img key={slot} src={icon} alt={label} title={label} className="w-7 h-7 rounded object-cover" loading="lazy" />
                    ) : (
                      <span key={slot} title={label} className="inline-flex w-7 h-7 items-center justify-center rounded border border-zinc-700 bg-zinc-800 p-1">
                        <img src={ARMOR_SLOT_ICONS[slot]} alt={label} className="w-full h-full object-contain" />
                      </span>
                    );
                  })}
                </div>
                {set.notas && <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{set.notas}</p>}
              </div>
              <div className="ml-auto">
                <CardActions
                  onView={onView && (() => onView(set))}
                  onShare={onShare && (() => onShare(set))}
                  onDuplicate={() => onDuplicate(set)}
                  onEdit={() => onEdit(set)}
                  onReset={onReset && modified ? () => onReset(set) : undefined}
                  onDelete={() => onDelete(set)}
                  deleteMode={set.isDefault ? 'hide' : 'delete'}
                />
              </div>
            </div>

            {/* Protección por tipo + total */}
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-x-2 gap-y-1 sm:gap-2 text-center">
              {ALL_DAMAGE_TYPES.map((dt) => (
                <div key={dt} title={t(DAMAGE_TYPE_LABELS[dt])} className="flex items-center justify-center gap-1.5 sm:block">
                  <div className="text-sm text-zinc-400 flex items-center justify-center gap-0.5">
                    <DamageIcon type={dt} /> <span className="hidden sm:inline">{t(DAMAGE_TYPE_LABELS[dt]).slice(0, 4)}</span>
                  </div>
                  <div className="text-base font-semibold text-zinc-100 tabular-nums">{Math.round(prot.perType[dt] || 0)}</div>
                </div>
              ))}
              <div className="flex items-center justify-center gap-1.5 sm:block">
                <div className="text-sm text-zinc-400">{t("Total")}</div>
                <div className="text-base font-bold text-amber-300 tabular-nums">{Math.round(totalProt)}</div>
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-zinc-800 flex flex-wrap items-center gap-x-3 gap-y-1">
              {bonuses.map((b) => (
                <span key={b.type} className="text-sm text-zinc-300">
                  <BonusIcon bonus={b.type} /> {bonusName(t(ARMOR_BONUS_LABELS[b.type]))} <span className="font-medium text-amber-300">{bonusValue(ARMOR_BONUS_LABELS[b.type], b.value)}</span>
                </span>
              ))}
              {needsSubclase && <span className="text-sm text-zinc-400 italic">{t('Seleccioná la subclase')}</span>}
              {bonuses.length === 0 && !needsSubclase && <span className="text-sm text-zinc-500">{t('Sin bonus')}</span>}
              {onToggleSelect && (
                <label className="ml-auto flex items-center gap-1.5 text-sm text-zinc-300 cursor-pointer hover:text-zinc-100">
                  <input type="checkbox" checked={isSelected} onChange={() => onToggleSelect(set.id)} className="accent-amber-500 cursor-pointer" />
                  {t("Comparar")}
                </label>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
