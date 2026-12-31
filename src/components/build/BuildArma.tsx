'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Collapsible } from '@/components/ui/Collapsible';
import { useToast } from '@/components/ui/Toast';
import { SUBCATEGORIAS_POR_CLASE } from '@/lib/engine/constants';
import { canUseWeapon } from '@/lib/engine/damage';
import { useBuildWeapon, DEFAULT_WEAPON } from '@/hooks/useBuildWeapon';
import { useCharacter } from '@/hooks/useCharacter';
import { useWeapons } from '@/hooks/useWeapons';
import { useT } from '@/i18n/I18nProvider';
import type { Weapon, Subcategoria } from '@/types/weapon';
import { BuildWeaponForm } from './BuildWeaponForm';
import { ArrowForm } from './ArrowForm';

export function BuildArma() {
  const t = useT();
  const {
    weapon, setWeapon,
    weaponMode, setWeaponMode,
    secondaryWeapon, setSecondaryWeapon,
    arrows, setArrows,
    hasWeapon, hasSecondaryWeapon,
    loaded,
  } = useBuildWeapon();
  const { character } = useCharacter();
  const { addWeapon, customCount } = useWeapons();
  const { toast } = useToast();

  const isBarbaro = character.subclase === 'Bárbaro';
  const isArquero = character.clase === 'Arquero';
  // Cualquier arma de la clase: el juego no separa 1 y 2 manos en la subcategoría
  // (hay hachas de Caballero y lanzas de dos manos), así que el usuario decide qué carga.
  const allowedSubcats = SUBCATEGORIAS_POR_CLASE[character.clase];
  // Al limpiar desde el aviso se vuelve a montar el formulario para que tome el arma nueva
  const [formKey, setFormKey] = useState(0);
  // Inválida si es de otro tipo de arma o si pide otra subclase ("Requiere Bárbaro" para un Caballero)
  const notForMe = (w: Weapon) => !canUseWeapon(w, character.subclase);
  const invalid = [
    hasWeapon && notForMe(weapon) ? { w: weapon, set: setWeapon, id: DEFAULT_WEAPON.id } : null,
    isBarbaro && weaponMode === 'duales' && hasSecondaryWeapon && notForMe(secondaryWeapon)
      ? { w: secondaryWeapon, set: setSecondaryWeapon, id: 'build-weapon-secondary' } : null,
  ].filter(Boolean) as { w: Weapon; set: (w: Weapon) => void; id: string }[];
  const clearInvalid = () => {
    for (const x of invalid) x.set({ ...DEFAULT_WEAPON, id: x.id, clase: character.clase, subcategoria: allowedSubcats[0] as Subcategoria });
    setFormKey((k) => k + 1);
  };
  const formProps = { fixedClase: character.clase, allowedSubcats, subclase: character.subclase };

  const MAX_CUSTOM = 50;
  const canSave = customCount < MAX_CUSTOM;

  const handleSaveWeapon = (w: Weapon) => {
    if (!canSave) {
      toast(t('Límite de {n} armas personalizadas alcanzado', { n: MAX_CUSTOM }), 'error');
      return;
    }
    if (!w.nombre.trim() || Object.keys(w.tiposDano).length === 0) {
      toast(t('El arma necesita nombre y al menos un tipo de daño'), 'error');
      return;
    }
    const { id, isDefault, createdAt, ...data } = w;
    addWeapon(data);
    toast(t('"{arma}" guardada en Mis armas', { arma: w.nombre }), 'success');
  };

  // Los formularios copian el arma a estado local al montarse: si se montan antes de leer
  // localStorage arrancan vacios y pisan el arma guardada. Esperar a que cargue.
  if (!loaded) return null;

  return (
    <div className="space-y-4">
      {/* Weapon mode toggle for Bárbaro */}
      {isBarbaro && (
        <div>
          <label className="text-sm text-zinc-300 font-medium mb-1 block">{t("Modo de Arma")}</label>
          <div className="flex gap-1 bg-zinc-800 rounded-lg p-1">
            <button
              onClick={() => setWeaponMode('2manos')}
              className={`flex-1 px-3 py-1.5 text-base rounded-md transition-colors ${
                weaponMode === '2manos'
                  ? 'bg-amber-600 text-white font-medium'
                  : 'text-zinc-300 hover:text-zinc-100'
              }`}
            >
              {t("2 Manos")}
            </button>
            <button
              onClick={() => setWeaponMode('duales')}
              className={`flex-1 px-3 py-1.5 text-base rounded-md transition-colors ${
                weaponMode === 'duales'
                  ? 'bg-amber-600 text-white font-medium'
                  : 'text-zinc-300 hover:text-zinc-100'
              }`}
            >
              {t("Duales")}
            </button>
          </div>
        </div>
      )}

      {invalid.length > 0 && (
        <div className="rounded-md border border-red-800/60 bg-red-900/20 px-3 py-2 text-base text-red-200 flex flex-wrap items-center gap-3">
          <span className="flex-1 min-w-48">
            {invalid.map((x) => (x.w.subclase && x.w.subclase !== character.subclase
              ? t('"{arma}" es de {otra}: el {subclase} no puede usarla.', { arma: x.w.nombre || t('El arma'), otra: t(x.w.subclase), subclase: t(character.subclase) })
              : t('"{arma}" es {tipo}: el {subclase} no puede usarla.', { arma: x.w.nombre || t('El arma'), tipo: t(x.w.subcategoria), subclase: t(character.subclase) }))).join(' ')}{' '}
            {t('Los daños de abajo no corresponden a tu personaje.')}
          </span>
          <Button size="sm" variant="danger" onClick={clearInvalid}>{t('Limpiar arma')}</Button>
        </div>
      )}

      {/* Weapon forms */}
      {isBarbaro && weaponMode === 'duales' ? (
        <div className="space-y-3">
          <Collapsible title={t("Arma Principal")} icon="/icons/arma.svg" defaultOpen={true}>
            <BuildWeaponForm
              key={`p${formKey}`}
              weapon={weapon}
              onWeaponChange={(w) => setWeapon(w)}
              {...formProps}
            />
          </Collapsible>
          <Collapsible title={t("Arma Secundaria")} icon="/icons/arma.svg" defaultOpen={true}>
            <BuildWeaponForm
              key={`s${formKey}`}
              weapon={secondaryWeapon}
              onWeaponChange={(w) => setSecondaryWeapon(w)}
              showPreload={true}
              {...formProps}
            />
          </Collapsible>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => handleSaveWeapon(weapon)} disabled={!canSave || !hasWeapon}>
              {t("Guardar principal en Mis armas")}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => handleSaveWeapon(secondaryWeapon)} disabled={!canSave || !hasSecondaryWeapon}>
              {t("Guardar secundaria en Mis armas")}
            </Button>
          </div>
        </div>
      ) : (
        <>
          <BuildWeaponForm
            key={`p${formKey}`}
            weapon={weapon}
            onWeaponChange={(w) => setWeapon(w)}
            {...formProps}
          />
          <Button size="sm" variant="secondary" onClick={() => handleSaveWeapon(weapon)} disabled={!canSave || !hasWeapon}>
            {t("Guardar en Mis armas")}
          </Button>
        </>
      )}

      {/* Arrow section for Arquero */}
      {isArquero && (
        <Collapsible title={t("Flechas")} icon="/icons/flechas.svg" defaultOpen={false}>
          <ArrowForm
            arrows={arrows}
            onArrowsChange={(a) => setArrows(a)}
          />
        </Collapsible>
      )}
    </div>
  );
}
