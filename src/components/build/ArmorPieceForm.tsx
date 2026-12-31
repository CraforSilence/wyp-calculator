'use client';

import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { DamageIcon } from '@/components/icons/StatIcons';
import { QUALITY_STYLES } from '@/components/armor/ArmorPieceSummary';
import { ArmorBonusSlots, ArmorRarezaSelect, armorBonusLimitLabel } from '@/components/armor/ArmorBonusSlots';
import { ALL_DAMAGE_TYPES, DAMAGE_TYPE_LABELS, PHYSICAL_DAMAGE_TYPES, MAGICAL_DAMAGE_TYPES, PROTECTION_QUALITY_OPTIONS, type pieceRareza } from '@/lib/engine/constants';
import { useT } from '@/i18n/I18nProvider';
import type { ArmorPiece, ArmorSlot, ArmorBonus, ArmorUpgrade, ProtectionQuality } from '@/types/armor';
import type { DamageTypeName } from '@/types/weapon';

// Orden intercalado: físicos a la izquierda, mágicos a la derecha en grid-cols-2
const DAMAGE_TYPES_PAIRED = PHYSICAL_DAMAGE_TYPES.flatMap((p, i) => [p, MAGICAL_DAMAGE_TYPES[i]]);

interface ArmorPieceFormProps {
  slot: ArmorSlot;
  piece?: ArmorPiece;
  rareza: ReturnType<typeof pieceRareza>;
  /** Cuántas mejoras lleva esta pieza en el set cargado */
  maxUpgrades: number;
  onChange: (patch: Partial<ArmorPiece>) => void;
  onCancel: () => void;
}

/** Formulario de una pieza de armadura del Build. */
export function ArmorPieceForm({ slot, piece, rareza, maxUpgrades, onChange, onCancel }: ArmorPieceFormProps) {
  const t = useT();
  const isEmpty = !piece || piece.pba === 0;
  const bonuses: ArmorBonus[] = piece?.bonuses || [];
  const upgrades: ArmorUpgrade[] = piece?.upgrades || [];
  const extraUpgrades = upgrades.length - maxUpgrades;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Input
          label={t("PBA")}
          tooltip={t("Puntos Base de Armadura")}
          type="number"
          min={0}
          value={piece?.pba || 0}
          onChange={(e) => onChange({ pba: Number(e.target.value) })}
        />
        <Input
          label={t("BCMT")}
          tooltip={t("Bonus Calidad-Material-Tipo")}
          type="number"
          min={0}
          value={piece?.bcmt || 0}
          onChange={(e) => onChange({ bcmt: Number(e.target.value) })}
        />
      </div>

      <div>
        <span className="text-sm font-medium text-zinc-400 block mb-1">{t('Calidad de Protección')}</span>
        <div className="grid grid-cols-2 gap-1.5">
          {DAMAGE_TYPES_PAIRED.map((dt) => (
            <div key={dt} className="flex items-center gap-1.5">
              <DamageIcon type={dt} title={t(DAMAGE_TYPE_LABELS[dt])} className="w-[1.2em] h-[1.2em] shrink-0 text-base" />
              <select
                className={`flex-1 min-w-0 rounded border px-2 py-1.5 text-sm focus:outline-none focus:border-amber-500 transition-colors ${QUALITY_STYLES[piece?.protectionFactors[dt] || 'Normal']}`}
                value={piece?.protectionFactors[dt] || 'Normal'}
                title={t(DAMAGE_TYPE_LABELS[dt])}
                onChange={(e) => {
                  const val = e.target.value as ProtectionQuality | '';
                  const factors = { ...(piece?.protectionFactors || {}) };
                  if (val) factors[dt] = val as ProtectionQuality;
                  else delete factors[dt];
                  onChange({ protectionFactors: factors });
                }}
              >
                {PROTECTION_QUALITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100">{opt.label}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Bonus de pieza: los slots dependen de la rareza */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-sm font-medium text-zinc-400">
            Bonus <span className="font-normal text-zinc-500">· {armorBonusLimitLabel(rareza, t)}</span>
          </span>
          <ArmorRarezaSelect value={rareza} onChange={(r) => onChange({ rareza: r })} />
        </div>
        <ArmorBonusSlots
          bonuses={bonuses}
          slot={slot}
          rareza={rareza}
          onChange={(next) => onChange({ bonuses: next })}
          lockArtesano
        />
      </div>

      {/* Mejoras de armadura */}
      {!isEmpty && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-zinc-400">
              {t("Mejoras")}{' '}
              <span className={extraUpgrades > 0 ? 'text-red-400' : 'text-zinc-500'}>{upgrades.length}/{maxUpgrades}</span>{' '}
              <HelpPopover text={t('Mejoras de armadura: cada una agrega Resistir +1% o +2% a un tipo de daño. Cuántas lleva depende del set: Magnanitas 4 (magos 7), Champion 3 (magos 5), Dragon 2 (magos 4). El escudo y el brazalete no llevan.')} />
            </span>
            {upgrades.length < maxUpgrades && (
              <button
                onClick={() => {
                  const newUpgrades = [...upgrades, { type: 'punzante' as DamageTypeName, value: 1 }];
                  onChange({ upgrades: newUpgrades });
                }}
                className="text-sm text-amber-300 hover:text-amber-300 transition-colors"
              >
                {t("+ Mejora")}
              </button>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            {upgrades.map((upgrade, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <div className="flex-1 min-w-0">
                  <Select
                    value={upgrade.type}
                    onChange={(e) => {
                      const newUpgrades = [...upgrades];
                      newUpgrades[idx] = { ...newUpgrades[idx], type: e.target.value as DamageTypeName };
                      onChange({ upgrades: newUpgrades });
                    }}
                    options={ALL_DAMAGE_TYPES.map((dt) => ({ value: dt, label: DAMAGE_TYPE_LABELS[dt] }))}
                  />
                </div>
                <div className="w-16 shrink-0">
                  <Select
                    value={String(upgrade.value)}
                    onChange={(e) => {
                      const newUpgrades = [...upgrades];
                      newUpgrades[idx] = { ...newUpgrades[idx], value: Number(e.target.value) };
                      onChange({ upgrades: newUpgrades });
                    }}
                    options={[
                      { value: '1', label: '+1%' },
                      { value: '2', label: '+2%' },
                    ]}
                  />
                </div>
                <button
                  onClick={() => {
                    const newUpgrades = upgrades.filter((_, j) => j !== idx);
                    onChange({ upgrades: newUpgrades });
                  }}
                  className="shrink-0 w-7 h-7 flex items-center justify-center text-base text-red-400 hover:text-red-200 hover:bg-red-400/10 rounded transition-colors"
                  title={t("Eliminar mejora")}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          {maxUpgrades === 0 && upgrades.length === 0 && (
            <p className="text-sm text-zinc-500">{t('Esta pieza no lleva mejoras.')}</p>
          )}
          {extraUpgrades > 0 && (
            <p className="mt-1 text-sm text-red-400">
              {maxUpgrades === 0
                ? t('Esta pieza no lleva mejoras: sacalas.')
                : t('Esta pieza lleva hasta {max} mejoras: sacá {n}.', { max: maxUpgrades, n: extraUpgrades })}
            </p>
          )}
        </div>
      )}
      {isEmpty && (
        <button
          onClick={onCancel}
          className="w-full text-sm text-zinc-300 hover:text-zinc-100 py-1"
        >
          {t("Cancelar")}
        </button>
      )}
    </div>
  );
}
