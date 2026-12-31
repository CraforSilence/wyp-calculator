'use client';

import { Card } from '@/components/ui/Card';
import { Badge, rarezaToBadgeVariant } from '@/components/ui/Badge';
import { ArmorPieceSummary } from '@/components/armor/ArmorPieceSummary';
import { ARMOR_SLOT_ICONS, ARMOR_SLOT_LABELS, ARMOR_SLOT_LABEL_OVERRIDES, ITEM_DISTRIBUTION, maxArmorUpgrades, pieceRareza } from '@/lib/engine/constants';
import { armorPieceIcon } from '@/lib/armorIcons';
import { useT } from '@/i18n/I18nProvider';
import type { ArmorPiece, ArmorSlot, CatalogArmorSet } from '@/types/armor';
import type { Clase } from '@/types/character';
import { ArmorPieceForm } from './ArmorPieceForm';

interface ArmorPieceCardProps {
  slot: ArmorSlot;
  clase: Clase;
  piece?: ArmorPiece;
  /** Set cargado: da la rareza, el ícono y cuántas mejoras lleva la pieza */
  preset: CatalogArmorSet | null;
  isEditing: boolean;
  onEditing: (open: boolean) => void;
  onChange: (patch: Partial<ArmorPiece>) => void;
  onClear: () => void;
}

/** Una pieza de la armadura del Build: resumen, vacía o en edición. */
export function ArmorPieceCard({ slot, clase, piece, preset, isEditing, onEditing, onChange, onClear }: ArmorPieceCardProps) {
  const t = useT();
  const isEmpty = !piece || piece.pba === 0;
  const rareza = pieceRareza(piece, preset?.rareza);
  const slotLabel = ARMOR_SLOT_LABEL_OVERRIDES[clase]?.[slot] ?? ARMOR_SLOT_LABELS[slot];
  const pieceIcon = isEmpty ? undefined : armorPieceIcon(preset?.id, slot);

  return (
    <Card
      title={
        <span className="flex items-center justify-between w-full gap-2">
          <span className="flex items-center gap-2 min-w-0">
            {pieceIcon ? (
              <img src={pieceIcon} alt={slotLabel} className="shrink-0 w-10 h-10 rounded-lg object-cover" />
            ) : (
              <span className="inline-flex shrink-0 items-center justify-center w-10 h-10 rounded-lg border border-zinc-700 bg-zinc-800 p-1"><img src={ARMOR_SLOT_ICONS[slot]} alt={slotLabel} className="w-full h-full object-contain" /></span>
            )}
            <span className="flex flex-col items-start gap-0.5 min-w-0">
              <span>
                {slotLabel}
                <span className="ml-1.5 text-sm font-normal text-zinc-400" title={t("Parte del cuerpo que cubre: su peso en la protección total")}>
                  {Math.round((ITEM_DISTRIBUTION[slot] ?? 0) * 100)}%
                </span>
              </span>
              {!isEmpty && <Badge variant={rarezaToBadgeVariant(rareza)} className="!px-1.5 !py-0">{rareza}</Badge>}
            </span>
          </span>
          <span className="flex items-center gap-1 shrink-0">
            {!isEmpty && (
              <button
                onClick={() => onEditing(!isEditing)}
                className={`text-sm font-normal px-2 py-1 rounded transition-colors ${isEditing ? 'bg-amber-600 text-white hover:bg-amber-500' : 'text-amber-300 hover:text-amber-300 hover:bg-amber-400/10'}`}
                title={isEditing ? t("Cerrar el formulario") : t("Editar esta pieza")}
              >
                {isEditing ? t("Listo") : t("Editar")}
              </button>
            )}
            {piece && (
              <button
                onClick={() => { onClear(); onEditing(false); }}
                className="text-sm font-normal text-red-400 hover:text-red-200 hover:bg-red-400/10 px-2 py-1 rounded transition-colors"
                title={t("Borrar esta pieza")}
              >
                {t("Limpiar")}
              </button>
            )}
          </span>
        </span>
      }
      className={isEditing ? 'border-amber-600/60' : isEmpty ? 'border-dashed' : ''}
    >
      {!isEditing && piece && !isEmpty ? (
        <ArmorPieceSummary piece={piece} />
      ) : !isEditing ? (
        <div className="flex flex-col items-center justify-center gap-2 py-6 text-center">
          <span className="text-sm text-zinc-400">{t("Pieza vacía")}</span>
          <button
            onClick={() => onEditing(true)}
            className="text-sm text-amber-300 hover:text-amber-300 border border-amber-600/50 hover:bg-amber-400/10 px-3 py-1.5 rounded transition-colors"
          >
            {t("+ Cargar a mano")}
          </button>
        </div>
      ) : (
        <ArmorPieceForm slot={slot} piece={piece} rareza={rareza} maxUpgrades={maxArmorUpgrades(preset?.familia, clase, slot)} onChange={onChange} onCancel={() => onEditing(false)} />
      )}
    </Card>
  );
}
