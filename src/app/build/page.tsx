'use client';

import { useState } from 'react';
import { useSessionStorage } from '@/hooks/useSessionStorage';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { ImportModal } from '@/components/ui/ImportModal';
import { BuildPersonaje } from '@/components/build/BuildPersonaje';
import { BuildArma } from '@/components/build/BuildArma';
import { BuildJoyeria } from '@/components/build/BuildJoyeria';
import { BuildArmadura } from '@/components/build/BuildArmadura';
import { BuildDanos } from '@/components/build/BuildDanos';
import { BuildProtecciones } from '@/components/build/BuildProtecciones';
import { BuildSimulacion } from '@/components/build/BuildSimulacion';
import { StepIntro, StepNav, WithSidePanel } from '@/components/build/BuildSteps';
import { GuideStep } from '@/components/build/GuideStep';
import { WeaponDamagePanel } from '@/components/build/WeaponDamagePanel';
import { ArmorStatusPanel } from '@/components/build/ArmorStatusPanel';
import { PageHeader } from '@/components/layout/PageHeader';
import { ATTR_LABELS, missingMainStat } from '@/lib/character';
import { useCharacter } from '@/hooks/useCharacter';
import { useBuildWeapon } from '@/hooks/useBuildWeapon';
import { useBuildDamage } from '@/hooks/useBuildDamage';
import { useArmor } from '@/hooks/useArmor';
import { useJewelry } from '@/hooks/useJewelry';
import { useActiveArmorPreset } from '@/hooks/useActiveArmorPreset';
import { stripWeapon } from '@/lib/share';
import { useShare } from '@/components/ui/ShareProvider';
import { useShareImport } from '@/hooks/useShareImport';
import type { ShareResult, BuildPayload } from '@/lib/share';
import type { Weapon } from '@/types/weapon';
import { useT } from '@/i18n/I18nProvider';

// El id 'build' se conserva para no romper la pestaña guardada en sessionStorage.
const TABS = [
  { id: 'build', label: 'Personaje', short: 'Personaje' },
  { id: 'armas', label: 'Arma y Joyería', short: 'Arma' },
  { id: 'armadura', label: 'Armadura', short: 'Armadura' },
  { id: 'simulacion', label: 'Simulación', short: 'Simulación' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function BuildPage() {
  const t = useT();
  const [activeTab, setActiveTab] = useSessionStorage<TabId>('regnum-build-tab', 'build');
  const [showImport, setShowImport] = useState(false);
  const { toast } = useToast();
  const { share } = useShare();
  const { importShare } = useShareImport();
  const { character } = useCharacter();
  const {
    weapon, setWeapon, hasWeapon,
    weaponMode, setWeaponMode,
    secondaryWeapon, setSecondaryWeapon,
    arrows, setArrows,
  } = useBuildWeapon();
  const { weaponFits } = useBuildDamage();
  const { armorSet } = useArmor();
  const { jewelry } = useJewelry();
  // Mantiene los bonus del set precargado en la armadura aunque no se abra el paso 3
  useActiveArmorPreset();

  const hasArmorData = Object.values(armorSet.pieces).some((p) => p && p.pba > 0);
  const hasJewelry = Object.values(jewelry).some((p) => p.bonuses.length > 0);

  const tabIndex = TABS.findIndex((dt) => dt.id === activeTab);
  const prevTab = tabIndex > 0 ? TABS[tabIndex - 1] : undefined;
  const nextTab = tabIndex < TABS.length - 1 ? TABS[tabIndex + 1] : undefined;
  const goTo = (id: TabId) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportBuild = () => {
    const payload: BuildPayload = {
      character,
      weapon: stripWeapon(weapon),
      weaponMode,
      armor: armorSet,
      jewelry,
    };
    if (secondaryWeapon.nombre) {
      payload.secondaryWeapon = stripWeapon(secondaryWeapon);
    }
    if (arrows.nombre) {
      payload.arrows = arrows;
    }

    share('build', payload);
  };

  const handleImportBuild = (result: ShareResult) => {
    toast(importShare(result).message, 'success');
  };

  const missingAttr = missingMainStat(character);
  const weaponOk = hasWeapon && weaponFits;
  const tabDone: Record<TabId, boolean> = {
    build: !missingAttr,
    armas: weaponOk,
    armadura: hasArmorData,
    simulacion: false,
  };

  // Avisos al pie del paso; ningun paso bloquea el avance. La armadura es opcional, asi que no avisa.
  const nextHint: Partial<Record<TabId, string>> = {
    build: missingAttr ? t('Tu {atributo} sigue en el valor inicial: cargá el tuyo para ver tu daño real.', { atributo: t(ATTR_LABELS[missingAttr]) }) : undefined,
    armas: hasWeapon ? undefined : t('Sin arma no vas a poder simular tu daño. Podés seguir igual y volver después.'),
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title={t("Build")}
        description={t("Armá tu personaje paso a paso: clase y atributos, arma y joyería, armadura y, al final, la simulación contra un enemigo.")}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setShowImport(true)}>{t("Importar build")}</Button>
            <Button size="sm" onClick={handleExportBuild}>{t("Compartir build")}</Button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="grid grid-cols-4 sm:flex sm:gap-1 mb-6 border-b border-zinc-800">
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            aria-current={activeTab === tab.id ? 'step' : undefined}
            className={`flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-1 sm:px-4 py-2 text-sm sm:text-base font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'border-amber-500 text-amber-300'
                : 'border-transparent text-zinc-300 hover:text-zinc-100'
            }`}
          >
            <span
              aria-hidden
              className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-sm font-semibold ${
                tabDone[tab.id]
                  ? 'bg-emerald-600 text-white'
                  : activeTab === tab.id
                    ? 'bg-amber-600 text-white'
                    : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              {tabDone[tab.id] ? '✓' : i + 1}
            </span>
            {/* En celular va el nombre corto, debajo del número */}
            <span className="sm:hidden">{t(tab.short)}</span>
            <span className="hidden sm:inline">{t(tab.label)}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'build' && (
        <>
          <StepIntro step={1} title={t("Elegí tu personaje")}>
            <p>{t('Son dos cosas: tu subclase y tus atributos. Todo lo demás del Build se calcula a partir de esto.')}</p>
          </StepIntro>
          <BuildPersonaje />
        </>
      )}

      {activeTab === 'armas' && (
        <>
        <StepIntro
          step={2}
          title={t("Cargá tu arma y tu joyería")}
        >
          <p>{t('El arma es lo único necesario. A medida que cargás, el panel de daño se actualiza solo.')}</p>
        </StepIntro>
        <WithSidePanel panel={<WeaponDamagePanel />}>
          <GuideStep
            n={1}
            title={t('Tu arma')}
            hint={character.clase === 'Arquero'
              ? t('Buscala en "Precargar arma existente" y se completa todo. Si no está, copiá los datos que muestra el juego. Más abajo cargá también tus flechas: suman daño.')
              : t('Buscala en "Precargar arma existente" y se completa todo. Si no está, copiá los datos que muestra el juego.')}
            status={weaponOk ? 'done' : 'todo'}
            collapsible
          >
            <BuildArma />
          </GuideStep>

          <GuideStep
            n={2}
            title={t('Joyería')}
            hint={t('Elegí tus anillos y tu amuleto de la lista, o agregá sus bonus uno por uno. Suben tu daño y tu defensa.')}
            status={hasJewelry ? 'done' : 'optional'}
            collapsible
          >
            <BuildJoyeria />
          </GuideStep>

          <GuideStep n={3} title={t('Tu daño, en detalle')} hint={t('No hay que completar nada: es el resultado de lo que cargaste arriba.')} status="result" collapsible>
            <BuildDanos />
          </GuideStep>
        </WithSidePanel>
        </>
      )}

      {activeTab === 'armadura' && (
        <>
        <StepIntro
          step={3}
          title={t("Cargá tu armadura (opcional)")}
        >
          <p>{t('Sirve para saber cuánto daño te hacen. Si solo querés ver cuánto pegás, podés saltear este paso.')}</p>
        </StepIntro>
        <WithSidePanel panel={<ArmorStatusPanel />}>
          <GuideStep
            n={1}
            title={t('Tu armadura')}
            hint={t('Elegí tu set de la lista y se cargan todas las piezas. Después podés ajustar cada una con "Editar".')}
            status={hasArmorData ? 'done' : 'optional'}
            collapsible
          >
            <BuildArmadura />
          </GuideStep>

          <GuideStep n={2} title={t('Tu protección, en detalle')} hint={t('No hay que completar nada: cuánto te protege cada pieza contra cada tipo de daño.')} status="result" collapsible>
            <BuildProtecciones />
          </GuideStep>
        </WithSidePanel>
        </>
      )}

      {activeTab === 'simulacion' && (
        <>
        <StepIntro
          step={4}
          title={t("Simulá el combate")}
        >
          <p>{t('Elegí la pregunta, completá los puntos que digan "Falta" y tocá Simular. Lo opcional lo podés dejar para después.')}</p>
        </StepIntro>
        <BuildSimulacion onGoTo={goTo} />
        </>
      )}

      <StepNav
        prev={prevTab && { label: t(prevTab.label), onClick: () => goTo(prevTab.id) }}
        next={nextTab && { label: t(nextTab.label), onClick: () => goTo(nextTab.id) }}
        hint={nextHint[activeTab]}
      />

      <ImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        expectedType="build"
        onImport={handleImportBuild}
      />
    </div>
  );
}
