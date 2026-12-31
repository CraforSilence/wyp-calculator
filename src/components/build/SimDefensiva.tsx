'use client';

import { useMemo } from 'react';
import { readStored, useLocalStorage } from '@/hooks/useLocalStorage';
import { useArmor } from '@/hooks/useArmor';
import { useActiveArmorPreset } from '@/hooks/useActiveArmorPreset';
import { useBuildDamage } from '@/hooks/useBuildDamage';
import { useSavedSims } from '@/hooks/useSavedSims';
import { aggregateJewelryBonuses } from '@/hooks/useJewelry';
import { COMPARE_HITS, COMPARE_SEED, RESTORE_KEYS, compareStats, signature, type SimSnapshot } from '@/lib/simCompare';
import { ENEMY_WEAPON_COPY_KEY, weaponSignature } from '@/lib/simRestore';
import { generateId } from '@/lib/utils';
import { useWeapons } from '@/hooks/useWeapons';
import { calcWeaponDamage, canUseWeapon } from '@/lib/engine/damage';
import { simulateHits, seededRng } from '@/lib/engine/simulation';
import { claseDe, CRIT_BASE, SUBCLASE_MAIN_STAT } from '@/lib/engine/constants';
import { applyDefenderMods, hasMods } from '@/lib/powers';
import { ATTR_LABELS } from '@/lib/character';
import { SubclassFilter } from '@/components/character/SubclassFilter';
import { WeaponIcon } from '@/components/icons/WeaponIcon';
import { IconSelect } from '@/components/ui/IconSelect';
import { Input } from '@/components/ui/Input';
import { WithSidePanel } from './BuildSteps';
import { GuideStep } from './GuideStep';
import { useScenario } from './SimEscenario';
import { DiffBadge, SimComparar } from './SimComparar';
import { SimResultados } from './SimResultados';
import {
  ArmorSummary, EMPTY_JEWELRY, MissingStep, OptionalSteps, ResultSection, ScenarioComparison, SimPanel, TextButton, WeaponSummary,
  loadedPieces, PanelComparison, showResult, type SimMeta,
} from './SimShared';
import type { JewelrySet } from '@/types/jewelry';
import type { DamageTypeName, Weapon, WeaponCalcResult } from '@/types/weapon';
import type { CharacterProfile, Subclase } from '@/types/character';
import type { SimulationResult } from '@/types/simulation';
import { useT } from '@/i18n/I18nProvider';

/** ¿Cuánto daño te hacen? El arma de un enemigo contra tu armadura. */
export function SimDefensiva({ onGoTo }: { onGoTo?: (step: 'armadura') => void }) {
  const t = useT();
  const { armorSet: myArmor } = useArmor();
  const { activePreset } = useActiveArmorPreset();
  const { character, jewelry } = useBuildDamage();

  const [enemyWeaponId, setEnemyWeaponId] = useLocalStorage<string>('regnum-sim-enemy-weapon', '');
  // Solo al volver a una simulación guardada cuya arma ya no está igual en el catálogo
  const [weaponCopy] = useLocalStorage<Weapon | null>(ENEMY_WEAPON_COPY_KEY, null);
  const { weapons: catalog } = useWeapons();
  const weapons = useMemo(
    () => (weaponCopy && weaponCopy.id === enemyWeaponId ? [weaponCopy, ...catalog] : catalog),
    [weaponCopy, enemyWeaponId, catalog],
  );
  const [enemySubclase, setEnemySubclase] = useLocalStorage<Subclase>('regnum-sim-def-subclase', 'Bárbaro');
  const [mainStat, setMainStat] = useLocalStorage<number>('regnum-sim-def-mainstat', 100);
  const [enemyJewelry, setEnemyJewelry] = useLocalStorage<JewelrySet>('regnum-sim-enemy-jewelry', EMPTY_JEWELRY);
  const [result, setResult] = useLocalStorage<SimulationResult | null>('regnum-sim-def-result', null);
  const [base, setBase] = useLocalStorage<SimulationResult | null>('regnum-sim-def-base', null);
  const [stats, setStats] = useLocalStorage<WeaponCalcResult | null>('regnum-sim-def-stats', null);
  const [meta, setMeta] = useLocalStorage<SimMeta | null>('regnum-sim-def-meta', null);

  const enemyClase = claseDe(enemySubclase);
  const attr = SUBCLASE_MAIN_STAT[enemySubclase];

  // Solo las armas que puede usar esa subclase. Si la elegida no le sirve, vuelve a aparecer al cambiar de enemigo.
  const usable = useMemo(() => weapons.filter((w) => canUseWeapon(w, enemySubclase)), [weapons, enemySubclase]);
  const weaponOptions = useMemo(() => [
    ...usable.filter((w) => !w.isDefault).map((w) => ({ value: w.id, label: w.nombre, group: 'Mis armas' })),
    ...usable.filter((w) => w.isDefault)
      .sort((x, y) => x.subcategoria.localeCompare(y.subcategoria) || x.nombre.localeCompare(y.nombre))
      .map((w) => ({ value: w.id, label: w.nombre, group: w.subcategoria })),
  ], [usable]);
  const enemyWeapon = usable.find((w) => w.id === enemyWeaponId) ?? null;

  const enemyProfile = useMemo<CharacterProfile>(() => ({
    clase: enemyClase,
    subclase: enemySubclase,
    stats: { STR: 20, DXT: 20, INT: 20, [attr]: mainStat },
    critBase: CRIT_BASE[enemySubclase],
    critMult: 1.5,
  }), [enemyClase, enemySubclase, attr, mainStat]);

  // Escenario de la defensiva: tu defensa y lo que le bajás al atacante, y sus poderes
  const weaponTypes = useMemo(() => Object.keys(enemyWeapon?.tiposDano ?? {}) as DamageTypeName[], [enemyWeapon]);
  const scenario = useScenario({ side: 'defensiva', mySub: character.subclase, enemySub: enemySubclase, attackerWeaponTypes: weaponTypes });
  const withPowers = hasMods(scenario.mods);

  const calc = useMemo(
    () => (enemyWeapon ? calcWeaponDamage(enemyWeapon, enemyProfile, enemyJewelry) : null),
    [enemyWeapon, enemyProfile, enemyJewelry],
  );
  const powerCalc = useMemo(
    () => (enemyWeapon && withPowers ? calcWeaponDamage(enemyWeapon, enemyProfile, enemyJewelry, null, scenario.mods.attacker) : null),
    [enemyWeapon, withPowers, enemyProfile, enemyJewelry, scenario.mods.attacker],
  );
  const finalArmor = useMemo(
    () => (withPowers ? applyDefenderMods(myArmor, scenario.mods.defender) : myArmor),
    [withPowers, myArmor, scenario.mods.defender],
  );

  const finalCalc = powerCalc ?? calc;
  const firma = signature(finalCalc, enemyProfile, enemyJewelry, finalArmor, character.subclase, jewelry);
  const stale = !!result && !!meta && meta.firma !== firma;

  const sims = useSavedSims('defensiva');
  const pieces = loadedPieces(myArmor, character.subclase);
  const armorName = activePreset?.nombre ?? t('{n} piezas de armadura', { n: pieces });

  const simulate = () => {
    if (!enemyWeapon || !finalCalc) return;
    // Misma semilla con y sin poderes, como en la ofensiva
    const seed = Math.floor(Math.random() * 2 ** 31);
    const shown = simulateHits(enemyWeapon, enemyProfile, enemyJewelry, finalArmor, 10, character.subclase, jewelry, finalCalc, seededRng(seed));
    setResult(shown);
    setBase(withPowers ? simulateHits(enemyWeapon, enemyProfile, enemyJewelry, myArmor, 10, character.subclase, jewelry, calc, seededRng(seed)) : null);
    setStats(finalCalc);
    // La misma pelea con muchos golpes: es la que se compara
    const long = simulateHits(enemyWeapon, enemyProfile, enemyJewelry, finalArmor, COMPARE_HITS, character.subclase, jewelry, finalCalc, seededRng(COMPARE_SEED));
    const foto: SimSnapshot = {
      id: generateId(),
      partes: {
        subclase: character.subclase,
        arma: weaponSignature(enemyWeapon),
        joyeria: signature(aggregateJewelryBonuses(jewelry)),
        armadura: signature(myArmor),
        enemigo: enemySubclase,
        atributoEnemigo: String(mainStat),
        joyeriaEnemiga: signature(aggregateJewelryBonuses(enemyJewelry)),
        poderes: signature(scenario.active.map((p) => [p.group, p.entry.key, p.level])),
      },
      atacante: enemySubclase,
      defensor: character.subclase,
      arma: enemyWeapon.nombre,
      armadura: armorName,
      atributo: { stat: attr, valor: mainStat },
      joyeria: aggregateJewelryBonuses(jewelry),
      joyeriaEnemiga: aggregateJewelryBonuses(enemyJewelry),
      poderes: scenario.active.map((p) => ({ ...p.entry.power.nombre, nivel: p.level, grupo: p.group })),
      ...compareStats(long, finalCalc.golpesPorSeg),
      critPct: finalCalc.critTotalPct,
      golpes: shown.hits.map((h) => (h.isCrit ? { d: h.finalDamage, c: 1 } : { d: h.finalDamage })),
      datos: { ...readStored(RESTORE_KEYS.defensiva), [ENEMY_WEAPON_COPY_KEY]: enemyWeapon },
    };
    setMeta({ firma, subclase: enemySubclase, arma: enemyWeapon.nombre, foto });
    showResult();
  };

  const clearAttacker = () => {
    setEnemyWeaponId('');
    setResult(null);
    setBase(null);
    setStats(null);
    setMeta(null);
  };

  if (pieces === 0) {
    return (
      <MissingStep
        text={t('Para probar un arma enemiga contra vos necesitás cargar tu armadura.')}
        why={t('Se carga en el paso 3. Con elegir un set de la lista alcanza, y después volvés acá.')}
        button={t('Cargar armadura →')}
        onClick={onGoTo && (() => onGoTo('armadura'))}
      />
    );
  }

  const bonusCount = Object.values(enemyJewelry).reduce((s, p) => s + p.bonuses.length, 0);
  const current = result ? meta?.foto ?? null : null;
  const compare = (
    <SimComparar
      side="defensiva"
      sims={sims}
      current={current}
      stale={stale}
      defaultName={current ? t('{arma} contra {rival}', { arma: current.arma, rival: current.armadura }) : ''}
    />
  );
  const resultWeapon = meta?.arma ?? enemyWeapon?.nombre;

  return (
    <div className="space-y-6">
      <WithSidePanel
        panel={(
          <SimPanel
            attacker={{
              subclase: enemySubclase,
              who: t('{subclase} enemigo', { subclase: t(enemySubclase) }),
              detail: enemyWeapon?.nombre ?? t('arma sin elegir'),
            }}
            defender={{
              subclase: character.subclase,
              who: t('Vos ({subclase})', { subclase: t(character.subclase) }),
              detail: armorName,
            }}
            steps={[
              { id: 'sim-1', label: t('Tu armadura'), status: 'done' },
              { id: 'sim-2', label: t('El enemigo'), status: 'done' },
              { id: 'sim-3', label: t('Su arma'), status: enemyWeapon ? 'done' : 'todo' },
              { id: 'sim-joyeria', label: t('Su joyería'), status: bonusCount ? 'done' : 'optional' },
              { id: 'sim-escenario', label: t('Poderes y buffs'), status: scenario.onCount ? 'done' : 'optional' },
            ]}
            next={enemyWeapon
              ? t('Todo listo. Tocá el botón para ver cuánto te saca.')
              : t('Falta elegir con qué arma te ataca (punto 3).')}
            ready={!!enemyWeapon}
            button={t('🛡️ Simular 10 golpes del enemigo')}
            onSimulate={simulate}
            result={result}
            stale={stale}
            comparison={current && sims.reference && sims.reference.id !== current.id && (
              <PanelComparison name={sims.reference.nombre}><DiffBadge value={current.promedio} reference={sims.reference.promedio} side="defensiva" /></PanelComparison>
            )}
          />
        )}
      >
        <GuideStep
          id="sim-1"
          n={1}
          title={t('Tu armadura')}
          hint={t('Es la que cargaste en el paso 3. Tu joyería también suma a tu defensa.')}
          status="done"
          action={onGoTo && <TextButton onClick={() => onGoTo('armadura')}>{t('Cambiar armadura')}</TextButton>}
        >
          {activePreset && <p className="mb-2 text-base font-semibold text-amber-300">{activePreset.nombre}</p>}
          <ArmorSummary armor={myArmor} subclase={character.subclase} />
        </GuideStep>

        <GuideStep
          id="sim-2"
          n={2}
          title={t('¿Quién te ataca?')}
          hint={t('Elegí la subclase del enemigo. Define qué armas puede usar y qué atributo le sube el daño.')}
          status="done"
        >
          <SubclassFilter value={enemySubclase} onChange={setEnemySubclase} />
          <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
            <div className="w-48">
              <Input
                label={t('{atributo} del enemigo', { atributo: t(ATTR_LABELS[attr]) })}
                type="number"
                min={20}
                max={120}
                value={mainStat}
                onChange={(e) => setMainStat(Number(e.target.value))}
              />
            </div>
            <p className="min-w-60 flex-1 text-base text-zinc-300">
              {t('Es su atributo principal, sin contar arma ni joyería: cuanto más alto, más te pega. Si no lo sabés, dejá 100 como ejemplo.')}
            </p>
          </div>
        </GuideStep>

        <GuideStep
          id="sim-3"
          n={3}
          title={t('¿Con qué arma te ataca?')}
          hint={t('Elegí un arma de la lista. Solo aparecen las que puede usar un {subclase}, y primero las que guardaste en Mis armas.', { subclase: t(enemySubclase) })}
          status={enemyWeapon ? 'done' : 'todo'}
          action={enemyWeapon && <TextButton danger onClick={clearAttacker}>{t('Limpiar')}</TextButton>}
        >
          <div className="space-y-3">
            <IconSelect
              label={t('Arma del enemigo')}
              value={enemyWeapon?.id ?? ''}
              onChange={(id) => { if (id) setEnemyWeaponId(id); }}
              renderIcon={(id) => {
                const w = usable.find((x) => x.id === id);
                return w ? <WeaponIcon subcategoria={w.subcategoria} icon={w.icon} /> : null;
              }}
              options={[{ value: '', label: t('Elegir arma del enemigo...') }, ...weaponOptions]}
              className={`w-full ${enemyWeapon ? '' : 'border-amber-500/60'}`}
            />
            {calc && <WeaponSummary calc={calc} powerCalc={powerCalc} enemy />}
            {enemyClase === 'Arquero' && <p className="text-base text-zinc-400">{t('El arco del enemigo se calcula sin flechas.')}</p>}
          </div>
        </GuideStep>

        <OptionalSteps
          first={4}
          jewelry={enemyJewelry}
          onJewelry={setEnemyJewelry}
          jewelryHint={t('Sus anillos y su amuleto pueden darle atributos, crítico y daño: te pega más fuerte.')}
          scenario={scenario}
          scenarioHint={t('Prendé tus defensas, los buffs de tus aliados o los poderes del enemigo, y mirá cuánto cambia lo que recibís.')}
          enemySub={enemySubclase}
        />
      </WithSidePanel>

      {result && (
        <ResultSection
          title={resultWeapon
            ? t('Resultado: daño que recibís de un {subclase} con {arma}', { subclase: t(meta?.subclase ?? enemySubclase), arma: resultWeapon })
            : t('Resultado: daño que recibís de un {subclase}', { subclase: t(meta?.subclase ?? enemySubclase) })}
          stale={stale}
          onSimulate={enemyWeapon ? simulate : undefined}
        >
          {base && <ScenarioComparison result={result} base={base} defensive />}
          {compare}
          <SimResultados result={result} weaponStats={stats ?? calc} defensive />
        </ResultSection>
      )}
      {!result && compare}
    </div>
  );
}
