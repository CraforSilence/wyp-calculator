'use client';

import type { CharacterProfile } from '@/types/character';
import { SUBCLASE_MAIN_STAT, ATTRIBUTE_MULTIPLIERS, ARMOR_CLASSES, CRIT_BASE } from '@/lib/engine/constants';
import { RAZAS_POR_REINO, PUNTOS_CREACION, raceBase, firstRaceFor, type Raza, type Reino } from '@/data/races';
import { ATTR_LABELS, ATTR_ORDER, baseStats, reinoDe, usesRaceBase, type AttrKey } from '@/lib/character';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/I18nProvider';
import { StatIcon, type StatIconId } from '@/components/icons/StatIcons';

interface StatsPanelProps {
  character: CharacterProfile;
  onUpdate: (updates: Partial<CharacterProfile>) => void;
}

const REINOS: Reino[] = ['Alsius', 'Ignis', 'Syrtis'];
const ATTR_ICON: Record<AttrKey, StatIconId> = {
  STR: 'fuerza', DXT: 'destreza', INT: 'inteligencia', CON: 'constitucion', CONC: 'concentracion',
};

/** Etiqueta con su ícono adelante. */
function IconLabel({ icon, children }: { icon: StatIconId; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <StatIcon id={icon} />
      {children}
    </span>
  );
}
const selectClass = 'bg-zinc-800 border border-zinc-700 rounded px-2.5 py-1.5 text-base text-zinc-100 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30';

export function StatsPanel({ character, onUpdate }: StatsPanelProps) {
  const t = useT();
  const mainStat = SUBCLASE_MAIN_STAT[character.subclase];
  const attrMult = ATTRIBUTE_MULTIPLIERS[character.subclase];
  const armorClass = ARMOR_CLASSES[character.subclase];
  const critBase = CRIT_BASE[character.subclase];
  const reino = reinoDe(character);
  const raza = character.raza ?? firstRaceFor(character.clase, reino);
  const base = raceBase(raza, character.clase);
  const isBase = usesRaceBase(character);

  const updateStat = (stat: AttrKey, value: number) => {
    onUpdate({ stats: { ...character.stats, [stat]: value } });
  };

  // Al cambiar de raza o reino, si los atributos eran los iniciales se cargan los de la nueva raza
  const changeRace = (nuevaRaza: Raza, nuevoReino: Reino) => {
    const stats = isBase ? baseStats(nuevaRaza, character.clase) : null;
    onUpdate({ raza: nuevaRaza, reino: nuevoReino, ...(stats ? { stats } : {}) });
  };

  const changeRealm = (nuevoReino: Reino) => {
    const keep = RAZAS_POR_REINO[nuevoReino].includes(raza) && raceBase(raza, character.clase);
    changeRace(keep ? raza : firstRaceFor(character.clase, nuevoReino), nuevoReino);
  };

  return (
      <div className="space-y-4">
        <div className="rounded-md border border-sky-800/50 bg-sky-900/15 px-3 py-2.5 text-base text-zinc-200">
          <p className="font-medium text-sky-200">{t('Cómo cargarlos')}</p>
          <p className="mt-1">
            {t('Poné los valores de tu nivel actual, pero')}{' '}
            <strong className="text-zinc-100">{t('sin arma, armadura ni joyería que sumen atributos')}</strong>{' '}
            {t('y sin buffs activos (Coloso, Fuerza de oso, Bendición…).')}
          </p>
          <p className="mt-1 text-sm text-zinc-300">
            {t('Lo que suman tu arma, tu joyería y tu armadura lo calculamos nosotros con lo que cargues en los pasos siguientes; si lo dejás puesto, se cuenta dos veces.')}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="pj-reino" className="text-sm text-zinc-300 font-medium"><IconLabel icon="reino">{t('Reino')}</IconLabel></label>
            <select id="pj-reino" value={reino} onChange={(e) => changeRealm(e.target.value as Reino)} className={selectClass}>
              {REINOS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="pj-raza" className="text-sm text-zinc-300 font-medium"><IconLabel icon="raza">{t('Raza')}</IconLabel></label>
            <select id="pj-raza" value={raza} onChange={(e) => changeRace(e.target.value as Raza, reino)} className={selectClass}>
              {RAZAS_POR_REINO[reino].map((r) => {
                const ok = !!raceBase(r, character.clase);
                return (
                  <option key={r} value={r} disabled={!ok}>
                    {t(r)}{ok ? '' : ` (${t('no puede ser {clase}', { clase: t(character.clase) })})`}
                  </option>
                );
              })}
            </select>
          </div>
          <Input
            id="pj-nivel"
            label={<IconLabel icon="nivel">{t('Nivel')}</IconLabel>}
            type="number"
            min={1}
            max={60}
            value={character.nivel ?? 60}
            onChange={(e) => onUpdate({ nivel: Math.min(60, Math.max(1, Number(e.target.value) || 1)) })}
          />
        </div>

        <div className={`flex flex-wrap items-center gap-2 text-sm rounded px-2.5 py-1.5 ${isBase ? 'bg-amber-600/10 text-amber-300' : 'bg-zinc-800/60 text-zinc-300'}`}>
          {isBase ? (
            <span>
              {t('Por ahora son los atributos iniciales de {raza} {clase} (nivel 1, sin los {n} puntos libres). Cargá los tuyos para ver tu daño real.', {
                raza: t(raza), clase: t(character.clase), n: PUNTOS_CREACION,
              })}
            </span>
          ) : (
            <>
              <span className="flex-1">{t('Usando tus atributos.')}</span>
              {base && (
                <Button size="sm" variant="ghost" onClick={() => onUpdate({ stats: { ...base } })}>
                  {t('Volver a los iniciales de {raza}', { raza: t(raza) })}
                </Button>
              )}
            </>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {ATTR_ORDER.map((stat) => {
            const isMain = stat === mainStat;
            return (
              <div key={stat} className={`${isMain ? 'ring-1 ring-amber-500/50 rounded-lg p-2' : 'p-2'}`}>
                <Input
                  id={`pj-attr-${stat}`}
                  label={<IconLabel icon={ATTR_ICON[stat]}>{t(ATTR_LABELS[stat])}{isMain && <span className="text-amber-300">({t('Principal')})</span>}</IconLabel>}
                  type="number"
                  min={1}
                  max={400}
                  value={character.stats[stat] ?? base?.[stat] ?? 20}
                  onChange={(e) => updateStat(stat, Number(e.target.value))}
                />
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
          <Input
            id="pj-crit-mult"
            label={<IconLabel icon="critDmg">{t('Multiplicador de crítico')}</IconLabel>}
            type="number"
            step="0.1"
            min={1}
            max={5}
            value={character.critMult}
            onChange={(e) => onUpdate({ critMult: Number(e.target.value) })}
          />
          <p className="min-w-60 flex-1 text-base text-zinc-300">{t('Cuánto se multiplica un golpe crítico. Lo normal es 1.5: no hace falta tocarlo.')}</p>
        </div>

        <p className="text-base text-zinc-300">{t('Esto ya viene con tu subclase, no hay que cargarlo:')}</p>
        <div className="grid gap-3 text-sm text-zinc-300 sm:grid-cols-3">
          <div className="bg-zinc-800/50 rounded p-2">
            <StatIcon id="critChance" />{' '}
            <span className="text-zinc-400">{t('Chance de crítico base:')}</span>{' '}
            <span className="text-zinc-100">{critBase}%</span>
          </div>
          <div className="bg-zinc-800/50 rounded p-2">
            <StatIcon id="atributoClase" />{' '}
            <span className="text-zinc-400">{t('Daño por punto de atributo:')}</span>{' '}
            <span className="text-zinc-100">x{attrMult}</span>
          </div>
          <div className="bg-zinc-800/50 rounded p-2">
            <StatIcon id="armadura" />{' '}
            <span className="text-zinc-400">{t('Clase de Armadura:')}</span>{' '}
            <span className="text-zinc-100">{armorClass}</span>
          </div>
        </div>
      </div>
  );
}
