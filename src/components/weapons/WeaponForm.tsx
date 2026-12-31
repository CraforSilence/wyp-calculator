'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { SUBCATEGORIAS_POR_CLASE } from '@/lib/engine/constants';
import { muescaSlots } from '@/lib/muescas';
import { bonusRowsOf, damageRowsOf, rowsToWeapon, type BonusRow, type DamageRow, type MuescaRow } from '@/lib/weaponRows';
import { WeaponRowsFields } from './WeaponRowsFields';
import type { Weapon, Velocidad, Rareza, Subcategoria } from '@/types/weapon';
import type { Clase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';
import { WeaponIcon } from '@/components/icons/WeaponIcon';
import { IconSelect } from '@/components/ui/IconSelect';
import { WithSidePanel } from '@/components/build/BuildSteps';
import { DamagePanel, EmptyDamagePanel } from '@/components/build/WeaponDamagePanel';
import { useCharacter } from '@/hooks/useCharacter';
import { useWeapons } from '@/hooks/useWeapons';
import { calcWeaponDamage } from '@/lib/engine/damage';

interface WeaponFormProps {
  onSave: (weapon: Omit<Weapon, 'id' | 'createdAt'>) => void;
  editingWeapon?: Weapon | null;
  onCancel?: () => void;
}

export function WeaponForm({ onSave, editingWeapon, onCancel }: WeaponFormProps) {
  const t = useT();
  const { character } = useCharacter();
  const { weapons: savedWeapons } = useWeapons();
  const [nombre, setNombre] = useState(editingWeapon?.nombre || '');
  const [clase, setClase] = useState<Clase>(editingWeapon?.clase || 'Guerrero');
  const [subcategoria, setSubcategoria] = useState<string>(editingWeapon?.subcategoria || 'Lanza');
  const [velocidad, setVelocidad] = useState<Velocidad>(editingWeapon?.velocidad || 'media');
  const [rareza, setRareza] = useState<Rareza>(editingWeapon?.rareza || 'Épica');
  const [bonusAtributo, setBonusAtributo] = useState(editingWeapon?.bonusAtributo || 0);
  const [notas, setNotas] = useState(editingWeapon?.notas || '');
  const [damageRows, setDamageRows] = useState<DamageRow[]>(() => damageRowsOf(editingWeapon));
  const [bonusRows, setBonusRows] = useState<BonusRow[]>(() => bonusRowsOf(editingWeapon));
  const [muescaRows, setMuescaRows] = useState<MuescaRow[]>(() => (editingWeapon ? muescaSlots(editingWeapon) : []));
  // Arma de la que se partió al crear una nueva con "Precargar" (no se guarda: es solo una base).
  const [baseId, setBaseId] = useState('');

  const loadWeapon = (w: Weapon) => {
    setBaseId(w.id);
    setNombre(w.nombre);
    setClase(w.clase);
    setSubcategoria(w.subcategoria);
    setVelocidad(w.velocidad);
    setRareza(w.rareza);
    setBonusAtributo(w.bonusAtributo);
    setNotas(w.notas || '');
    setDamageRows(damageRowsOf(w));
    setBonusRows(bonusRowsOf(w));
    setMuescaRows(muescaSlots(w));
  };

  const toWeaponData = (): Omit<Weapon, 'id' | 'createdAt'> => {
    return {
      nombre: nombre.trim(),
      clase,
      subcategoria: subcategoria as Subcategoria,
      velocidad,
      rareza,
      bonusAtributo,
      ...rowsToWeapon(damageRows, bonusRows, muescaRows),
      notas,
      isDefault: editingWeapon?.isDefault,
    };
  };

  const handleSubmit = () => {
    if (!nombre.trim()) return;
    onSave(toWeaponData());
  };

  // Vista previa: el daño del arma tal como está en el formulario, con el personaje actual.
  const draft = toWeaponData();
  const preview = Object.keys(draft.tiposDano).length > 0
    ? calcWeaponDamage({ ...draft, id: editingWeapon?.id ?? 'draft', createdAt: '' }, character, null)
    : null;
  const customOptions = savedWeapons.filter((w) => !w.isDefault);
  const defaultOptions = savedWeapons.filter((w) => w.isDefault);

  const subcatOptions = SUBCATEGORIAS_POR_CLASE[clase].map((s) => ({ value: s, label: s }));

  return (
    <WithSidePanel panel={preview
      ? <DamagePanel calc={preview} subclase={character.subclase} title={draft.nombre || t('Nueva Arma')} />
      : <EmptyDamagePanel text={t('Cargá el daño base y acá vas a ver el daño del arma con tu personaje.')} />}>
    <Card title={editingWeapon ? t("Editar Arma") : t("Nueva Arma")}>
      <div className="@container space-y-5">
        {/* Datos básicos: ícono del tipo junto al nombre (y al precargador), el resto en una fila */}
        <div className="flex gap-3 items-end">
          <span className="hidden sm:inline-flex shrink-0 items-center justify-center w-14 h-14 rounded-lg border border-zinc-700 bg-zinc-800 p-1.5">
            <WeaponIcon subcategoria={subcategoria} className="w-full h-full object-contain" />
          </span>
          <div className={`flex-1 min-w-0 grid gap-3 ${editingWeapon ? '' : 'sm:grid-cols-2'}`}>
            {!editingWeapon && (
              <div className="flex flex-col gap-1 min-w-0">
                <label className="text-sm text-zinc-300 font-medium">{t("Partir de un arma existente")}</label>
                <select
                  value={baseId}
                  onChange={(e) => {
                    const found = savedWeapons.find((w) => w.id === e.target.value);
                    if (found) loadWeapon(found);
                  }}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-base text-zinc-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="" disabled>{t("Elegir arma para cargar...")}</option>
                  {customOptions.length > 0 && (
                    <optgroup label={t("Mis armas")}>
                      {customOptions.map((w) => <option key={w.id} value={w.id}>[{w.clase[0]}] {w.nombre}</option>)}
                    </optgroup>
                  )}
                  {defaultOptions.length > 0 && (
                    <optgroup label={t("Armas base")}>
                      {defaultOptions.map((w) => <option key={w.id} value={w.id}>[{w.clase[0]}] {w.nombre}</option>)}
                    </optgroup>
                  )}
                </select>
              </div>
            )}
            <Input label={t("Nombre")} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 @lg:grid-cols-3 @2xl:grid-cols-5 gap-3">
          <Select label={t("Clase")} value={clase} onChange={(e) => { setClase(e.target.value as Clase); setSubcategoria(SUBCATEGORIAS_POR_CLASE[e.target.value as Clase][0]); }}
            options={[{ value: 'Guerrero', label: 'Guerrero' }, { value: 'Arquero', label: 'Arquero' }, { value: 'Mago', label: 'Mago' }]} />
          <IconSelect label={t('Subcategoría')} value={subcategoria} onChange={setSubcategoria} options={subcatOptions} renderIcon={(v) => <WeaponIcon subcategoria={v} />} />
          <Select label={t("Velocidad")} value={velocidad} onChange={(e) => setVelocidad(e.target.value as Velocidad)}
            options={[{ value: 'lenta', label: 'Lenta' }, { value: 'media', label: 'Media' }, { value: 'rapida', label: 'Rapida' }]} />
          <Select label={t("Rareza")} value={rareza} onChange={(e) => setRareza(e.target.value as Rareza)}
            options={[{ value: 'Épica', label: 'Épica' }, { value: 'Mágica', label: 'Mágica' }, { value: 'Legendaria', label: 'Legendaria' }, { value: 'Arcana', label: 'Arcana' }, { value: 'Artesano', label: 'Artesano' }]} />
          <Input label={t('Stat Base (+daño)')} type="number" value={bonusAtributo} onChange={(e) => setBonusAtributo(Number(e.target.value))} />
        </div>

        <WeaponRowsFields
          rareza={rareza}
          damageRows={damageRows} onDamageRows={setDamageRows}
          muescaRows={muescaRows} onMuescaRows={setMuescaRows}
          bonusRows={bonusRows} onBonusRows={setBonusRows}
        />

        {/* Notas y acciones en la misma franja */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-end pt-4 border-t border-zinc-800">
          <div className="flex-1 flex flex-col gap-1">
            <label className="text-sm text-zinc-300 font-medium">{t("Notas")}</label>
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              rows={1}
              className="bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-base text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500 resize-y min-h-[2.125rem]"
            />
          </div>
          <div className="flex gap-2 justify-end shrink-0">
            {onCancel && <Button variant="secondary" onClick={onCancel}>{t("Cancelar")}</Button>}
            <Button onClick={handleSubmit} disabled={!nombre.trim()}>
              {editingWeapon ? t("Guardar") : t("Agregar Arma")}
            </Button>
          </div>
        </div>
      </div>
    </Card>
    </WithSidePanel>
  );
}
