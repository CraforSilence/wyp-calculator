'use client';

import { useMemo } from 'react';
import { readStored, useLocalStorage } from '@/hooks/useLocalStorage';
import { useBuildDamage } from '@/hooks/useBuildDamage';
import { useSavedSims } from '@/hooks/useSavedSims';
import { aggregateJewelryBonuses } from '@/hooks/useJewelry';
import { COMPARE_HITS, COMPARE_SEED, RESTORE_KEYS, compareStats, signature, type SimSnapshot } from '@/lib/simCompare';
import { generateId } from '@/lib/utils';
import { useCharacter } from '@/hooks/useCharacter';
import { ATTR_LABELS, missingMainStat } from '@/lib/character';
import { simulateHits, seededRng } from '@/lib/engine/simulation';
import { filterArmorForSubclase, setBonusesFor } from '@/lib/engine/armor';
import { SUBCLASE_MAIN_STAT } from '@/lib/engine/constants';
import { baseSetsFor as setsFor } from '@/lib/armorPreset';
import { applyDefenderMods, hasMods } from '@/lib/powers';
import { DEFAULT_ARMOR_SETS } from '@/data/default-armor';
import { countActiveModifiers } from '@/components/armor/ArmorModifiersSection';
import { armorSetOptions } from '@/components/armor/armorSetOptions';
import { ArmorSetIcon } from '@/components/icons/ArmorSetIcon';
import { SubclassFilter } from '@/components/character/SubclassFilter';
import { IconSelect } from '@/components/ui/IconSelect';
import { Collapsible } from '@/components/ui/Collapsible';
import { WithSidePanel } from './BuildSteps';
import { EnemyArmorEditor } from './EnemyArmorEditor';
import { GuideStep } from './GuideStep';
import { useScenario } from './SimEscenario';
import { DiffBadge, SimComparar } from './SimComparar';
import { SimResultados } from './SimResultados';
import {
  ArmorSummary, EMPTY_ARMOR, EMPTY_JEWELRY, MissingStep, OptionalSteps, ResultSection, ScenarioComparison, SimPanel, TextButton,
  Warning, WeaponSummary, loadedPieces, makeEmptyPiece, PanelComparison, showResult, type SimMeta,
} from './SimShared';
import type { ArmorSet } from '@/types/armor';
import type { JewelrySet } from '@/types/jewelry';
import type { DamageTypeName, WeaponCalcResult } from '@/types/weapon';
import type { Subclase } from '@/types/character';
import type { SimulationResult } from '@/types/simulation';
import { useT } from '@/i18n/I18nProvider';

type BaseSet = (typeof DEFAULT_ARMOR_SETS)[number];

const armorFromSet = (set: BaseSet, subclase: Subclase): ArmorSet => filterArmorForSubclase({
  ...EMPTY_ARMOR,
  pieces: { ...set.pieces },
  bonusConjunto: setBonusesFor(set, subclase),
}, subclase);

/** El set base cargado, si nadie le editó las piezas. */
const findLoadedSet = (armor: ArmorSet, subclase: Subclase) => {
  const pieces = JSON.stringify(armor.pieces);
  return setsFor(subclase).find((s) => JSON.stringify(armorFromSet(s, subclase).pieces) === pieces);
};

/** ¿Cuánto daño le hacés? Tu arma contra la armadura de un enemigo. */
export function SimOfensiva({ onGoTo }: { onGoTo?: (step: 'build' | 'armas') => void }) {
  const t = useT();
  // Personaje (con los atributos de la armadura), joyería y daño del arma tal como los calcula el Build:
  // con flechas o en duales si corresponde
  const { character, jewelry, weapon, hasWeapon, weaponFits, mainCalc, calcWith, isArquero, hasArrows, arrows, isDualMode, hasSecondaryWeapon, secondaryWeapon } = useBuildDamage();

  const { character: ownCharacter } = useCharacter();

  const [enemyArmor, setEnemyArmor] = useLocalStorage<ArmorSet>('regnum-sim-enemy-armor', EMPTY_ARMOR);
  const [enemySubclase, setEnemySubclase] = useLocalStorage<Subclase>('regnum-sim-enemy-subclase', 'Bárbaro');
  const [enemyJewelry, setEnemyJewelry] = useLocalStorage<JewelrySet>('regnum-sim-enemy-jewelry', EMPTY_JEWELRY);
  const [result, setResult] = useLocalStorage<SimulationResult | null>('regnum-sim-off-result', null);
  // Los mismos golpes sin ningún poder, para comparar (solo si el Escenario tenía algo prendido)
  const [base, setBase] = useLocalStorage<SimulationResult | null>('regnum-sim-off-base', null);
  // Estadísticas del arma con las que se simuló (si después cambia el Escenario, el resultado no se mezcla)
  const [stats, setStats] = useLocalStorage<WeaponCalcResult | null>('regnum-sim-off-stats', null);
  // Los resultados guardados antes de que existiera esta clave no la tienen: se muestran sin aviso
  const [meta, setMeta] = useLocalStorage<SimMeta | null>('regnum-sim-off-meta', null);

  const weaponTypes = useMemo(
    () => (mainCalc ? Object.keys(mainCalc.desglose) : Object.keys(weapon.tiposDano)) as DamageTypeName[],
    [mainCalc, weapon.tiposDano],
  );
  const scenario = useScenario({ side: 'ofensiva', mySub: character.subclase, enemySub: enemySubclase, attackerWeaponTypes: weaponTypes });
  const withPowers = hasMods(scenario.mods);
  const powerCalc = useMemo(
    () => (withPowers ? calcWith(scenario.mods.attacker) : mainCalc),
    [withPowers, calcWith, scenario.mods.attacker, mainCalc],
  );
  const finalArmor = useMemo(
    () => (withPowers ? applyDefenderMods(enemyArmor, scenario.mods.defender) : enemyArmor),
    [withPowers, enemyArmor, scenario.mods.defender],
  );

  const pieces = loadedPieces(enemyArmor, enemySubclase);
  const loadedSet = useMemo(() => (pieces ? findLoadedSet(enemyArmor, enemySubclase) : undefined), [pieces, enemyArmor, enemySubclase]);
  const setOptions = useMemo(() => armorSetOptions(setsFor(enemySubclase).map((s) => ({ ...s, isDefault: true }))), [enemySubclase]);

  // Los modificadores valen aunque no haya piezas: se muestran y se pueden limpiar
  const modifiers = countActiveModifiers(enemyArmor);

  const armorName = !pieces ? (modifiers ? t('sin piezas, con modificadores') : t('sin armadura')) : loadedSet?.nombre ?? t('{n} piezas a mano', { n: pieces });

  const changeSubclase = (next: Subclase) => {
    // Un set base sin editar sigue a la subclase: se vuelve a cargar si la nueva lo usa y, si no, se saca.
    // Las piezas editadas a mano no se tocan.
    if (loadedSet && next !== enemySubclase) {
      const { pieces: nextPieces, bonusConjunto } = setsFor(next).some((s) => s.id === loadedSet.id) ? armorFromSet(loadedSet, next) : EMPTY_ARMOR;
      setEnemyArmor((prev) => ({ ...prev, pieces: nextPieces, bonusConjunto }));
    }
    setEnemySubclase(next);
  };

  const firma = signature(powerCalc, character, jewelry, finalArmor, enemySubclase, enemyJewelry);
  const stale = !!result && !!meta && meta.firma !== firma;

  const sims = useSavedSims('ofensiva');

  const simulate = () => {
    if (!hasWeapon || !mainCalc || !powerCalc) return;
    // Misma semilla con y sin poderes: los mismos golpes y críticos, así se ve solo lo que cambian los poderes
    const seed = Math.floor(Math.random() * 2 ** 31);
    const shown = simulateHits(weapon, character, jewelry, finalArmor, 10, enemySubclase, enemyJewelry, powerCalc, seededRng(seed));
    setResult(shown);
    setStats(powerCalc);
    setBase(withPowers ? simulateHits(weapon, character, jewelry, enemyArmor, 10, enemySubclase, enemyJewelry, mainCalc, seededRng(seed)) : null);
    // La misma pelea con muchos golpes: es la que se compara
    const long = simulateHits(weapon, character, jewelry, finalArmor, COMPARE_HITS, enemySubclase, enemyJewelry, powerCalc, seededRng(COMPARE_SEED));
    const second = isDualMode && hasSecondaryWeapon ? secondaryWeapon : null;
    const usedArrows = isArquero && hasArrows ? arrows : null;
    const stat = SUBCLASE_MAIN_STAT[character.subclase];
    const foto: SimSnapshot = {
      id: generateId(),
      partes: {
        subclase: character.subclase,
        arma: signature({ ...weapon, id: '', createdAt: '' }, second && { ...second, id: '', createdAt: '' }),
        flechas: usedArrows ? signature(usedArrows) : '',
        // Los que trae la armadura propia también cuentan: suben el daño
        atributos: signature(character.stats[stat], character.equipStats, character.critMult),
        joyeria: signature(aggregateJewelryBonuses(jewelry)),
        armadura: signature(enemyArmor),
        enemigo: enemySubclase,
        joyeriaEnemiga: signature(aggregateJewelryBonuses(enemyJewelry)),
        poderes: signature(scenario.active.map((p) => [p.group, p.entry.key, p.level])),
      },
      atacante: character.subclase,
      defensor: enemySubclase,
      arma: [weapon.nombre, second?.nombre].filter(Boolean).join(' + '),
      armadura: pieces || modifiers ? armorName : '',
      flechas: usedArrows?.nombre,
      atributo: { stat, valor: character.stats[stat] },
      joyeria: aggregateJewelryBonuses(jewelry),
      joyeriaEnemiga: aggregateJewelryBonuses(enemyJewelry),
      poderes: scenario.active.map((p) => ({ ...p.entry.power.nombre, nivel: p.level, grupo: p.group })),
      ...compareStats(long, powerCalc.golpesPorSeg),
      critPct: powerCalc.critTotalPct,
      golpes: shown.hits.map((h) => (h.isCrit ? { d: h.finalDamage, c: 1 } : { d: h.finalDamage })),
      datos: readStored(RESTORE_KEYS.ofensiva),
    };
    setMeta({ firma, subclase: enemySubclase, arma: weapon.nombre, foto });
    showResult();
  };

  if (!hasWeapon || !mainCalc) {
    return (
      <MissingStep
        text={t('Para simular tu daño necesitás cargar un arma.')}
        why={t('Se carga en el paso 2. Con elegir una de la lista alcanza, y después volvés acá.')}
        button={t('Cargar arma →')}
        onClick={onGoTo && (() => onGoTo('armas'))}
      />
    );
  }

  const current = result ? meta?.foto ?? null : null;
  const compare = (
    <SimComparar
      side="ofensiva"
      sims={sims}
      current={current}
      stale={stale}
      defaultName={current ? t('{arma} contra {rival}', { arma: current.arma || t('Tu arma'), rival: t(current.defensor) }) : ''}
    />
  );
  const missingAttr = missingMainStat(ownCharacter);
  const enemyName = t('{subclase} enemigo', { subclase: t(enemySubclase) });
  const bonusCount = Object.values(enemyJewelry).reduce((s, p) => s + p.bonuses.length, 0);

  return (
    <div className="space-y-6">
      <WithSidePanel
        panel={(
          <SimPanel
            attacker={{ subclase: character.subclase, who: t('Vos ({subclase})', { subclase: t(character.subclase) }), detail: weapon.nombre || t('Tu arma') }}
            defender={{ subclase: enemySubclase, who: enemyName, detail: armorName }}
            steps={[
              { id: 'sim-1', label: t('Tu arma'), status: weaponFits ? 'done' : 'todo' },
              { id: 'sim-2', label: t('El enemigo'), status: 'done' },
              { id: 'sim-3', label: t('Su armadura'), status: pieces ? 'done' : 'todo' },
              { id: 'sim-joyeria', label: t('Su joyería'), status: bonusCount ? 'done' : 'optional' },
              { id: 'sim-escenario', label: t('Poderes y buffs'), status: scenario.onCount ? 'done' : 'optional' },
            ]}
            next={!weaponFits
              ? t('Tu arma no es para un {subclase}: cambiala en el paso 2.', { subclase: t(character.subclase) })
              : pieces
              ? t('Todo listo. Tocá el botón para ver cuánto le sacás.')
              : t('Elegí la armadura del enemigo en el punto 3. Si simulás sin ella, el daño sale más alto que en un combate real.')}
            ready
            button={t('⚔️ Simular 10 golpes tuyos')}
            onSimulate={simulate}
            result={result}
            stale={stale}
            comparison={current && sims.reference && sims.reference.id !== current.id && (
              <PanelComparison name={sims.reference.nombre}><DiffBadge value={current.promedio} reference={sims.reference.promedio} side="ofensiva" /></PanelComparison>
            )}
          />
        )}
      >
        <GuideStep
          id="sim-1"
          n={1}
          title={t('Tu arma')}
          hint={t('Es la que cargaste en el paso 2, ya con tus atributos y tu joyería. Este daño es antes de la armadura del enemigo.')}
          status={weaponFits ? 'done' : 'todo'}
          action={onGoTo && <TextButton onClick={() => onGoTo('armas')}>{t('Cambiar arma')}</TextButton>}
        >
          <p className="mb-2 text-base font-semibold text-amber-300">{weapon.nombre || t('Tu arma')}</p>
          <WeaponSummary calc={mainCalc} powerCalc={withPowers ? powerCalc : null} />
          {!weaponFits && (
            <Warning
              text={t('Un {subclase} no puede usar esta arma, así que este daño no es real.', { subclase: t(character.subclase) })}
              button={t('Cambiar arma')}
              onClick={onGoTo && (() => onGoTo('armas'))}
            />
          )}
          {missingAttr && (
            <Warning
              text={t('Tu {atributo} sigue en el valor inicial: cargá el tuyo para ver tu daño real.', { atributo: t(ATTR_LABELS[missingAttr]) })}
              button={t('Cargar mis atributos')}
              onClick={onGoTo && (() => onGoTo('build'))}
            />
          )}
          {isArquero && !hasArrows && (
            <p className="mt-3 text-base text-amber-300">{t('No cargaste flechas: tu daño sale sin ellas. Se cargan en el paso 2, debajo del arma.')}</p>
          )}
        </GuideStep>

        <GuideStep
          id="sim-2"
          n={2}
          title={t('¿A quién le pegás?')}
          hint={t('Elegí la subclase del enemigo. Cambia qué piezas puede llevar y cuánto lo protegen.')}
          status="done"
        >
          <SubclassFilter value={enemySubclase} onChange={changeSubclase} />
        </GuideStep>

        <GuideStep
          id="sim-3"
          n={3}
          title={t('¿Qué armadura lleva?')}
          hint={t('Elegí un set de la lista y se cargan todas sus piezas. Si no sabés cuál usa, probá con el que más ves en la guerra.')}
          status={pieces ? 'done' : 'todo'}
          action={(pieces > 0 || modifiers > 0) && (
            <TextButton danger onClick={() => { setEnemyArmor(EMPTY_ARMOR); setResult(null); setBase(null); setStats(null); setMeta(null); }}>
              {t('Limpiar')}
            </TextButton>
          )}
        >
          <div className="space-y-3">
            <IconSelect
              label={t('Set del enemigo')}
              value={loadedSet?.id ?? ''}
              onChange={(id) => {
                const set = DEFAULT_ARMOR_SETS.find((s) => s.id === id);
                if (set) setEnemyArmor(armorFromSet(set, enemySubclase));
              }}
              renderIcon={(id) => {
                const set = DEFAULT_ARMOR_SETS.find((s) => s.id === id);
                return set ? <ArmorSetIcon set={{ ...set, isDefault: true }} className="w-[1.25em] h-[1.25em] p-px! border!" /> : null;
              }}
              options={[{ value: '', label: pieces ? t('Piezas cargadas a mano') : t('Elegir set del enemigo...') }, ...setOptions]}
              className={`w-full ${pieces ? '' : 'border-amber-500/60'}`}
            />
            {pieces > 0 && <ArmorSummary armor={enemyArmor} subclase={enemySubclase} />}
            {modifiers > 0 && <p className="text-base text-amber-300">{t('Tiene modificadores cargados a mano, que también cuentan. Están abajo, en "Modificadores enemigo".')}</p>}
            <Collapsible title={t('Ver o editar pieza por pieza (avanzado)')}>
              <EnemyArmorEditor
                armorSet={enemyArmor}
                enemySubclase={enemySubclase}
                onUpdateSlot={(slot, updates) => setEnemyArmor((prev) => ({
                  ...prev,
                  pieces: { ...prev.pieces, [slot]: { ...(prev.pieces[slot] || makeEmptyPiece(slot)), ...updates, slot } },
                }))}
                onUpdateSet={(updates) => setEnemyArmor((prev) => ({ ...prev, ...updates }))}
              />
            </Collapsible>
          </div>
        </GuideStep>

        <OptionalSteps
          first={4}
          jewelry={enemyJewelry}
          onJewelry={setEnemyJewelry}
          jewelryHint={t('Sus anillos y su amuleto pueden darle protección y resistencia: tu daño baja.')}
          scenario={scenario}
          scenarioHint={t('Prendé los poderes que se usarían en la pelea, tuyos, de aliados o del enemigo, y mirá cuánto cambia el daño.')}
          enemySub={enemySubclase}
        />
      </WithSidePanel>

      {result && (
        <ResultSection
          title={t('Resultado: daño que le hacés a un {subclase} con tu {arma}', {
            subclase: t(meta?.subclase ?? enemySubclase), arma: (meta?.arma ?? weapon.nombre) || t('arma'),
          })}
          stale={stale}
          onSimulate={simulate}
        >
          {base && <ScenarioComparison result={result} base={base} />}
          {compare}
          <SimResultados result={result} weaponStats={stats ?? mainCalc} />
        </ResultSection>
      )}
      {!result && compare}
    </div>
  );
}
