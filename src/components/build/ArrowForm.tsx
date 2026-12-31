'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { ALL_DAMAGE_TYPES, DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import { ARROW_BONUS_TYPES, EMPTY_DAMAGE_ROW, arrowBonusRowsOf, damageRowsOf, rowsToArrows, type BonusRow, type DamageRow } from '@/lib/weaponRows';
import { DEFAULT_ARROWS } from '@/hooks/useBuildWeapon';
import { useT } from '@/i18n/I18nProvider';
import type { ArrowSet, DamageTypeName } from '@/types/weapon';

interface ArrowFormProps {
  arrows: ArrowSet;
  onArrowsChange: (a: ArrowSet) => void;
}

/** Flechas del Arquero en el Build. */
export function ArrowForm({ arrows, onArrowsChange }: ArrowFormProps) {
  const t = useT();
  const [nombre, setNombre] = useState(arrows.nombre);
  const [damageRows, setDamageRows] = useState<DamageRow[]>(() => damageRowsOf(arrows));
  const [bonusRows, setBonusRows] = useState<BonusRow[]>(() => arrowBonusRowsOf(arrows));

  useEffect(() => {
    onArrowsChange({ nombre, ...rowsToArrows(damageRows, bonusRows) });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombre, damageRows, bonusRows]);

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Input label={t("Nombre de Flecha")} tooltip={t("Nombre para identificar este set de flechas.")} value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </div>
        <Button size="sm" variant="ghost" onClick={() => {
          setNombre(DEFAULT_ARROWS.nombre);
          setDamageRows(damageRowsOf(DEFAULT_ARROWS));
          setBonusRows(arrowBonusRowsOf(DEFAULT_ARROWS));
        }}>
          {t("Limpiar")}
        </Button>
      </div>

      {/* Damage types */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-300">{t('Daño de Flecha')} <HelpPopover text={t('Daño base de las flechas. Se suma al daño del arco.')} /></span>
          {damageRows.length < 4 && (
            <Button size="sm" variant="ghost" onClick={() => setDamageRows([...damageRows, EMPTY_DAMAGE_ROW])}>{t("+ Tipo")}</Button>
          )}
        </div>
        <div className="space-y-2">
          {damageRows.map((row, i) => (
            <div key={i} className="flex gap-2 items-end">
              <Select value={row.tipo} onChange={(e) => { const next = [...damageRows]; next[i] = { ...next[i], tipo: e.target.value as DamageTypeName }; setDamageRows(next); }}
                options={ALL_DAMAGE_TYPES.map((dt) => ({ value: dt, label: DAMAGE_TYPE_LABELS[dt] }))} />
              <Input type="number" placeholder={t('Mín')} value={row.min || ''} onChange={(e) => { const next = [...damageRows]; next[i] = { ...next[i], min: Number(e.target.value) }; setDamageRows(next); }} className="w-20" />
              <Input type="number" placeholder={t('Máx')} value={row.max || ''} onChange={(e) => { const next = [...damageRows]; next[i] = { ...next[i], max: Number(e.target.value) }; setDamageRows(next); }} className="w-20" />
              {damageRows.length > 1 && (
                <Button size="sm" variant="danger-ghost" onClick={() => setDamageRows(damageRows.filter((_, j) => j !== i))}>x</Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bonuses */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-300">{t("Bonus de Flecha")} <HelpPopover text={t('Modificadores de las flechas: Destreza, crítico y daño extra por tipo.')} /></span>
          {bonusRows.length < 6 && (
            <Button size="sm" variant="ghost" onClick={() => setBonusRows([...bonusRows, { tipo: 'Destreza', valor: 0 }])}>{t("+ Bonus")}</Button>
          )}
        </div>
        <div className="space-y-2">
          {bonusRows.map((row, i) => (
            <div key={i} className="flex gap-2 items-end">
              <Select value={row.tipo} onChange={(e) => { const next = [...bonusRows]; next[i] = { ...next[i], tipo: e.target.value }; setBonusRows(next); }}
                options={ARROW_BONUS_TYPES.map((dt) => ({ value: dt, label: dt }))} />
              <Input type="number" placeholder={t("Valor")} value={row.valor || ''} onChange={(e) => { const next = [...bonusRows]; next[i] = { ...next[i], valor: Number(e.target.value) }; setBonusRows(next); }} className="w-24" />
              <Button size="sm" variant="danger-ghost" onClick={() => setBonusRows(bonusRows.filter((_, j) => j !== i))}>x</Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
