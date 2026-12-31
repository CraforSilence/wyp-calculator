'use client';

import { ARMOR_BONUS_LABELS, DAMAGE_TYPE_LABELS, ALL_DAMAGE_TYPES } from '@/lib/engine/constants';
import { calcTotalProtection, filterArmorForSubclase, setBonusesFor, UPGRADE_BONUS_TYPE } from '@/lib/engine/armor';
import type { Subclase } from '@/types/character';
import type { CatalogArmorSet, ArmorBonus, ArmorBonusType } from '@/types/armor';
import type { DamageTypeName } from '@/types/weapon';
import { useT } from '@/i18n/I18nProvider';
import { bonusName, bonusValue } from '@/lib/bonusDisplay';
import { armorSetIcon } from '@/lib/armorIcons';

/**
 * Totaliza bonuses de piezas + mejoras + conjunto, agrupando por tipo. Con subclase cuenta solo
 * las piezas que esa subclase usa (como la protección: un Bárbaro no lleva escudo).
 */
export function getTotalBonuses(set: CatalogArmorSet, subclase?: string): ArmorBonus[] {
  const totals = new Map<ArmorBonusType, number>();
  const pieces = subclase ? filterArmorForSubclase(set, subclase as Subclase).pieces : set.pieces;

  // Bonuses de cada pieza, y sus mejoras (Resistir +1% / +2%) sumadas al Resistir de ese tipo
  for (const piece of Object.values(pieces)) {
    if (!piece) continue;
    for (const b of piece.bonuses) {
      totals.set(b.type, (totals.get(b.type) || 0) + b.value);
    }
    for (const u of piece.upgrades || []) {
      const type = UPGRADE_BONUS_TYPE[u.type];
      if (type) totals.set(type, (totals.get(type) || 0) + u.value);
    }
  }

  // Bonuses de conjunto (o por subclase si aplica)
  for (const b of setBonusesFor(set, subclase)) {
    totals.set(b.type, (totals.get(b.type) || 0) + b.value);
  }

  return Array.from(totals.entries()).map(([type, value]) => ({ type, value }));
}

/** El set como lo usa la subclase: la suya si tiene, si no la indicada. Solo para mostrar, no para guardar. */
export function setForSubclass(set: CatalogArmorSet, subclase?: string): CatalogArmorSet {
  const sub = set.subclase || subclase;
  return sub ? { ...filterArmorForSubclase(set, sub as Subclase), subclase: sub } : set;
}

/** Protección por tipo del set (con las piezas de su subclase) y la suma de todos los tipos. */
export function setProtection(set: CatalogArmorSet, armorClass: number) {
  const prot = calcTotalProtection({
    pieces: set.subclase ? filterArmorForSubclase(set, set.subclase as Subclase).pieces : set.pieces,
    bonusArmaduraPct: 0,
    generalResistance: { fisico: 0, magico: 0 },
    typeResistance: {},
    barrierPoints: {},
    meleeDmgReductionPct: 0,
    rangedDmgReductionPct: 0,
    bonusConjunto: setBonusesFor(set, set.subclase),
  }, armorClass);
  const totalProt = Object.values(prot.perType).reduce((a, b) => a + b, 0);
  return { prot, totalProt };
}

export interface ArmorSetTableProps {
  sets: CatalogArmorSet[];
  armorClass: number;
  /** Para los sets sin subclase propia (Dragón, Mercenario): con cuál se calculan */
  subclase?: string;
  /** Abre la ficha de solo lectura del set */
  onView?: (set: CatalogArmorSet) => void;
  onEdit: (set: CatalogArmorSet) => void;
  onDelete: (set: CatalogArmorSet) => void;
  onDuplicate: (set: CatalogArmorSet) => void;
  onShare?: (set: CatalogArmorSet) => void;
  onReset?: (set: CatalogArmorSet) => void;
  isModified?: (id: string) => boolean;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
}

export function ArmorSetTable({
  sets, armorClass, subclase, onView, onEdit, onDelete, onDuplicate, onShare,
  onReset, isModified, selectedIds, onToggleSelect,
}: ArmorSetTableProps) {
  const t = useT();
  if (sets.length === 0) return null;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-base">
        <thead>
          <tr className="border-b border-zinc-800 text-left">
            {onToggleSelect && <th className="py-2 px-2 w-8"></th>}
            <th className="py-2 px-3 text-sm font-medium text-zinc-400">{t("Nombre")}</th>
            <th className="hidden sm:table-cell py-2 px-3 text-sm font-medium text-zinc-400">{t("Clase")}</th>
            <th className="hidden sm:table-cell py-2 px-3 text-sm font-medium text-zinc-400">{t("Pzas")}</th>
            {ALL_DAMAGE_TYPES.map((dt) => (
              <th key={dt} className="hidden sm:table-cell py-2 px-2 text-sm font-medium text-zinc-400 text-right">
                {t(DAMAGE_TYPE_LABELS[dt]).slice(0, 4)}
              </th>
            ))}
            <th className="py-2 px-2 text-sm font-medium text-zinc-400 text-right">{t("Total")}</th>
            <th className="hidden sm:table-cell py-2 px-3 text-sm font-medium text-zinc-400">{t("Bonus")}</th>
            <th className="hidden sm:table-cell py-2 px-3 text-sm font-medium text-zinc-400 w-10"></th>
          </tr>
        </thead>
        <tbody>
          {sets.map((set) => {
            const modified = isModified?.(set.id) ?? false;
            const isSelected = selectedIds?.includes(set.id) ?? false;
            const { prot, totalProt } = setProtection(setForSubclass(set, subclase), armorClass);
            const pieceCount = Object.keys(setForSubclass(set, subclase).pieces).length;

            return (
              <tr
                key={set.id}
                className={`border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${
                  modified ? 'bg-yellow-900/10' : ''
                } ${!set.isDefault ? 'bg-amber-900/5' : ''} ${isSelected ? 'bg-amber-900/15' : ''}`}
              >
                {onToggleSelect && (
                  <td className="py-2 px-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(set.id)}
                      className="accent-amber-500 cursor-pointer"
                    />
                  </td>
                )}
                <td className="py-2 px-3">
                  <div className="flex items-center gap-2.5">
                    {(() => {
                      const icon = armorSetIcon(set.id);
                      return icon ? (
                        <img src={icon} alt="" className="shrink-0 w-9 h-9 rounded object-cover" loading="lazy" />
                      ) : (
                        <span className="inline-flex shrink-0 items-center justify-center w-9 h-9 rounded border border-zinc-700 bg-zinc-800 p-1">
                          <img src={set.clase === 'Mago' ? '/icons/tunica.svg' : '/icons/pechera.svg'} alt="" className="w-full h-full object-contain" />
                        </span>
                      );
                    })()}
                    <div className="min-w-0">
                      {/* En celular solo se ven nombre y total: tocando el nombre se abre la ficha con lo demás */}
                      {onView ? (
                        <button type="button" onClick={() => onView(set)} className="text-left font-medium leading-snug [overflow-wrap:anywhere] text-zinc-100 hover:text-amber-300 transition-colors cursor-pointer">{set.nombre}</button>
                      ) : (
                        <span className="text-zinc-100 font-medium">{set.nombre}</span>
                      )}
                      {set.notas && (
                        <span className="hidden sm:block text-sm text-zinc-400 mt-0.5">{set.notas}</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="hidden sm:table-cell py-2 px-3 text-zinc-300 text-sm">
                  {t(set.clase)}
                  {set.subclase && <span className="block text-zinc-400">{t(set.subclase)}</span>}
                </td>
                <td className="hidden sm:table-cell py-2 px-3 text-zinc-300 text-center">{pieceCount}</td>
                {ALL_DAMAGE_TYPES.map((dt) => (
                  <td key={dt} className="hidden sm:table-cell py-2 px-2 text-right text-zinc-200 tabular-nums">
                    {Math.round(prot.perType[dt] || 0)}
                  </td>
                ))}
                <td className="py-2 px-2 text-right font-medium text-amber-300 tabular-nums">
                  {Math.round(totalProt)}
                </td>
                <td className="hidden sm:table-cell py-2 px-3">
                  {(() => {
                    const allBonuses = getTotalBonuses(set, subclase);
                    const hasMultipleSubclases = set.bonusConjuntoPorSubclase && Object.keys(set.bonusConjuntoPorSubclase).length > 0;
                    return (
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                        {allBonuses.map((b, i) => (
                          <span key={i} className="text-sm">
                            <span className="text-zinc-300">{bonusName(t(ARMOR_BONUS_LABELS[b.type]))}</span>{' '}
                            <span className="font-medium text-amber-300">{bonusValue(ARMOR_BONUS_LABELS[b.type], b.value)}</span>
                          </span>
                        ))}
                        {allBonuses.length === 0 && hasMultipleSubclases && (
                          <span className="text-sm text-zinc-400 italic">{t('Seleccioná la subclase')}</span>
                        )}
                        {allBonuses.length === 0 && !hasMultipleSubclases && (
                          <span className="text-sm text-zinc-500">-</span>
                        )}
                      </div>
                    );
                  })()}
                </td>
                <td className="hidden sm:table-cell py-2 px-3">
                  <div className="flex items-center gap-1">
                    {onView && (
                      <button onClick={() => onView(set)} className="p-1 text-zinc-400 hover:text-sky-300 transition-colors" title={t("Ver detalle")}>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      </button>
                    )}
                    <button onClick={() => onEdit(set)} className="p-1 text-zinc-400 hover:text-amber-300 transition-colors" title={t("Editar")}>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    {onShare && (
                      <button onClick={() => onShare(set)} className="p-1 text-zinc-400 hover:text-emerald-400 transition-colors" title={t("Compartir")}>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                      </button>
                    )}
                    <button onClick={() => onDuplicate(set)} className="p-1 text-zinc-400 hover:text-blue-400 transition-colors" title={t("Duplicar")}>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    {onReset && modified && (
                      <button onClick={() => onReset(set)} className="p-1 text-zinc-400 hover:text-yellow-400 transition-colors" title={t('Volver a la original')}>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                    )}
                    <button onClick={() => onDelete(set)} className="p-1 text-zinc-400 hover:text-red-400 transition-colors" title={set.isDefault ? t("Ocultar") : t("Eliminar")}>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        {set.isDefault ? (
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        )}
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
