'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconSelect } from '@/components/ui/IconSelect';
import { WeaponIcon, weaponIconSrc } from '@/components/icons/WeaponIcon';
import { WeaponRowsFields } from '@/components/weapons/WeaponRowsFields';
import { SUBCATEGORIAS_POR_CLASE } from '@/lib/engine/constants';
import { muescaSlots } from '@/lib/muescas';
import { bonusRowsOf, damageRowsOf, rowsToWeapon, type BonusRow, type DamageRow, type MuescaRow } from '@/lib/weaponRows';
import { DEFAULT_WEAPON } from '@/hooks/useBuildWeapon';
import { useWeapons } from '@/hooks/useWeapons';
import { useT } from '@/i18n/I18nProvider';
import type { Weapon, Velocidad, Rareza, Subcategoria } from '@/types/weapon';
import type { Clase } from '@/types/character';

interface BuildWeaponFormProps {
  weapon: Weapon;
  onWeaponChange: (w: Weapon) => void;
  showPreload?: boolean;
  /** Clase del personaje: el arma queda atada a ella y no se muestra el selector de clase */
  fixedClase?: Clase;
  /** Tipos de arma que puede usar la subclase del personaje */
  allowedSubcats?: string[];
  /** Subclase del personaje: no se ofrecen armas que piden otra ("Requiere Bárbaro") */
  subclase?: string;
}

/** Formulario de un arma del Build: guarda cada cambio al momento. */
export function BuildWeaponForm({ weapon, onWeaponChange, showPreload = true, fixedClase, allowedSubcats, subclase }: BuildWeaponFormProps) {
  const t = useT();
  const [nombre, setNombre] = useState(weapon.nombre);
  const [claseLocal, setClase] = useState<Clase>(weapon.clase);
  const clase = fixedClase ?? claseLocal;
  const showClaseSelector = !fixedClase;
  const [subcategoria, setSubcategoria] = useState<string>(weapon.subcategoria);
  const [velocidad, setVelocidad] = useState<Velocidad>(weapon.velocidad);
  const [rareza, setRareza] = useState<Rareza>(weapon.rareza);
  const [bonusAtributo, setBonusAtributo] = useState(weapon.bonusAtributo);
  const [damageRows, setDamageRows] = useState<DamageRow[]>(() => damageRowsOf(weapon));
  const [bonusRows, setBonusRows] = useState<BonusRow[]>(() => bonusRowsOf(weapon));
  const [muescaRows, setMuescaRows] = useState<MuescaRow[]>(() => muescaSlots(weapon));
  // Subclase que pide el arma (solo precargadas que la traen); se toma del arma cargada, no del Build anterior
  const [weaponSubclase, setWeaponSubclase] = useState(weapon.subclase);
  // Miniatura del juego del arma precargada; se pierde al limpiar o cargar otra sin ícono
  const [icon, setIcon] = useState(weapon.icon);

  const loadWeapon = useCallback((w: Weapon) => {
    setNombre(w.nombre);
    setClase(w.clase);
    setSubcategoria(w.subcategoria);
    setVelocidad(w.velocidad);
    setRareza(w.rareza);
    setBonusAtributo(w.bonusAtributo);
    setDamageRows(damageRowsOf(w));
    setBonusRows(bonusRowsOf(w));
    setMuescaRows(muescaSlots(w));
    setWeaponSubclase(w.subclase);
    setIcon(w.icon);
  }, []);

  const { weapons: allSaved } = useWeapons();
  // Solo las armas que puede usar el personaje
  const { customOptions, defaultOptions, weaponById, presetOptions } = useMemo(() => {
    const savedWeapons = allSaved.filter((w) =>
      (!allowedSubcats || allowedSubcats.includes(w.subcategoria)) && (!subclase || !w.subclase || w.subclase === subclase));
    const customOptions = savedWeapons.filter((w) => !w.isDefault);
    const defaultOptions = savedWeapons.filter((w) => w.isDefault);
    // Para el precargador: Mis armas primero y las base agrupadas por tipo, en orden alfabético
    const presetOptions = [
      ...customOptions.map((w) => ({ value: w.id, label: w.nombre, group: 'Mis armas' })),
      ...[...defaultOptions]
        .sort((x, y) => x.subcategoria.localeCompare(y.subcategoria) || x.nombre.localeCompare(y.nombre))
        .map((w) => ({ value: w.id, label: w.nombre, group: w.subcategoria })),
    ];
    return { savedWeapons, customOptions, defaultOptions, weaponById: new Map(savedWeapons.map((w) => [w.id, w])), presetOptions };
  }, [allSaved, allowedSubcats, subclase]);
  // El arma cargada se reconoce por nombre (prioriza Mis armas): sobrevive a recargas y se
  // pierde sola al limpiar o renombrar.
  const loadedWeapon = nombre
    ? customOptions.find((w) => w.nombre === nombre) ?? defaultOptions.find((w) => w.nombre === nombre)
    : undefined;

  useEffect(() => {
    onWeaponChange({
      ...weapon,
      ...rowsToWeapon(damageRows, bonusRows, muescaRows),
      nombre, clase, subcategoria: subcategoria as Subcategoria, velocidad, rareza, bonusAtributo,
      subclase: weaponSubclase, notas: '', icon,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombre, clase, subcategoria, velocidad, rareza, bonusAtributo, damageRows, bonusRows, muescaRows, weaponSubclase, icon]);

  const subcatOptions = (allowedSubcats ?? SUBCATEGORIAS_POR_CLASE[clase]).map((s) => ({ value: s, label: s }));

  return (
    <Card title={
      <span className="flex items-center justify-between w-full gap-2">
        <span>{t("Datos del Arma")}</span>
        <Button size="sm" variant="ghost" onClick={() => loadWeapon({ ...DEFAULT_WEAPON, id: weapon.id, clase, subcategoria: (subcatOptions.some((o) => o.value === subcategoria) ? subcategoria : subcatOptions[0]?.value ?? subcategoria) as Subcategoria })}>
          {t("Limpiar")}
        </Button>
      </span>
    }>
      <div className="@container space-y-5">
        {/* Datos básicos: ícono del tipo junto al nombre (y al precargador), el resto en una fila */}
        <div className="flex gap-3 items-end">
          <span className="hidden sm:inline-flex shrink-0 items-center justify-center w-14 h-14 rounded-lg border border-zinc-700 bg-zinc-800 p-1.5">
            <img src={weaponIconSrc(subcategoria)} alt={t(subcategoria)} className="w-full h-full object-contain" />
          </span>
          <div className={`flex-1 min-w-0 grid gap-3 ${showPreload ? 'sm:grid-cols-2' : ''}`}>
            {showPreload && (
              <div className="flex flex-col gap-1 min-w-0">
                <label className="text-sm text-zinc-300 font-medium flex items-center gap-1.5">
                  {t("Precargar arma existente")}
                  {loadedWeapon && <span className="text-emerald-400">{t("✓ cargada")}</span>}
                </label>
                {/* Cada arma con el ícono de su tipo; las base agrupadas por tipo para encontrarlas rápido */}
                <IconSelect
                  value={loadedWeapon?.id ?? ''}
                  onChange={(id) => {
                    const found = weaponById.get(id);
                    if (found) loadWeapon(found);
                  }}
                  renderIcon={(id) => {
                    const w = weaponById.get(id);
                    return w ? <WeaponIcon subcategoria={w.subcategoria} icon={w.icon} /> : null;
                  }}
                  options={[{ value: '', label: t('Elegir arma para cargar...') }, ...presetOptions]}
                  className={`w-full ${loadedWeapon ? 'border-emerald-500! ring-1 ring-emerald-500/40' : ''}`}
                />
              </div>
            )}
            <Input label={t("Nombre")} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
        </div>
        <div className={`grid grid-cols-2 gap-3 ${showClaseSelector ? "@lg:grid-cols-3 @2xl:grid-cols-5" : "@lg:grid-cols-4"}`}>
          {showClaseSelector && (
            <Select label={t("Clase")} value={clase} onChange={(e) => { setClase(e.target.value as Clase); setSubcategoria(SUBCATEGORIAS_POR_CLASE[e.target.value as Clase][0]); }}
              options={[{ value: 'Guerrero', label: 'Guerrero' }, { value: 'Arquero', label: 'Arquero' }, { value: 'Mago', label: 'Mago' }]} />
          )}
          <IconSelect label={t('Subcategoría')} tooltip={t("Tipo de arma. Determina el multiplicador de atributo y animaciones.")} value={subcategoria} onChange={setSubcategoria} options={subcatOptions} renderIcon={(v) => <WeaponIcon subcategoria={v} />} />
          <Select label={t("Velocidad")} tooltip={t("Velocidad de ataque del arma. Afecta el DPS final.")} value={velocidad} onChange={(e) => setVelocidad(e.target.value as Velocidad)}
            options={[{ value: 'lenta', label: 'Lenta' }, { value: 'media', label: 'Media' }, { value: 'rapida', label: 'Rapida' }]} />
          <Select label={t("Rareza")} tooltip={t('Calidad del arma. Las armas de mayor rareza tienen mejores valores base y más muescas.')} value={rareza} onChange={(e) => setRareza(e.target.value as Rareza)}
            options={[{ value: 'Épica', label: 'Épica' }, { value: 'Mágica', label: 'Mágica' }, { value: 'Legendaria', label: 'Legendaria' }, { value: 'Arcana', label: 'Arcana' }, { value: 'Artesano', label: 'Artesano' }]} />
          <Input label={t('Stat Base (+daño)')} tooltip={t('Bonus de atributo base del arma (Fuerza, Inteligencia, etc). Se suma al atributo del personaje para calcular el daño extra.')} type="number" value={bonusAtributo} onChange={(e) => setBonusAtributo(Number(e.target.value))} />
        </div>

        <WeaponRowsFields
          rareza={rareza}
          damageRows={damageRows} onDamageRows={setDamageRows}
          muescaRows={muescaRows} onMuescaRows={setMuescaRows}
          bonusRows={bonusRows} onBonusRows={setBonusRows}
          help
        />
      </div>
    </Card>
  );
}
