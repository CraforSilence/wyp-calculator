import type { Clase, Subclase } from '@/types/character';
import type { DamageTypeName } from '@/types/weapon';
import type { ArmorSet } from '@/types/armor';
import { emptyAttackerMods, emptyDefenderMods, type AttackerMods, type DefenderMods, type PowerAttr } from '@/types/powers';
import { TRAINERS, type Discipline, type Localized, type Power, type PowerEffect } from '@/data/trainer';
import { EF } from '@/data/trainer/effects';
import { claseDe } from '@/lib/engine/constants';

/**
 * Poderes del Entrenador traducidos a números para la simulación.
 *
 * Los efectos del Entrenador son texto para mostrar ("Daño aplastante" + "+15%"). Acá se reconoce cada
 * efecto por su etiqueta del vocabulario EF y se pasa a un modificador del motor. Solo entran los que
 * cambian el golpe o la defensa; aturdir, velocidad de movimiento, salud, etc. no aparecen.
 */

/** Qué modifica un efecto */
export type PowerStat =
  | 'typeFlat' | 'typePct' | 'attrFlat' | 'attrPct' | 'classAttrPct'
  | 'weaponDmgPct' | 'critPct' | 'critDmgPct' | 'attackSpeedPct'
  | 'protPct' | 'resFisico' | 'resMagico' | 'resTipo' | 'rangedTakenPct';

const ATTACK_STATS = new Set<PowerStat>(['typeFlat', 'typePct', 'attrFlat', 'attrPct', 'classAttrPct', 'weaponDmgPct', 'critPct', 'critDmgPct', 'attackSpeedPct']);

export interface ParsedEffect {
  /** self: lo recibe quien tiene el poder (buff o costo); target: se lo pone al enemigo (debuff) */
  side: 'self' | 'target';
  role: 'attack' | 'defense';
  stat: PowerStat;
  type?: DamageTypeName;
  attr?: PowerAttr;
  /** Valor en cada nivel (1 a 5) */
  values: number[];
  /** Lo que se muestra: la etiqueta y el texto original de cada nivel */
  label: Localized;
  texts: string[];
}

export interface PowerEntry {
  /** Único: disciplina + poder (los de clase se comparten entre las dos subclases) */
  key: string;
  power: Power;
  discipline: Discipline;
  /** Subclases que lo tienen (las dos de la clase si es de una disciplina de clase) */
  subclases: Subclase[];
  clase: Clase;
  /** "Guerrero", "Bárbaro"... según de quién sea la disciplina */
  who: string;
  /** Puede alcanzar a un aliado: aura, o tiene alcance o área */
  reachesAllies: boolean;
  /** Efectos que el motor sabe aplicar (puede estar vacío: aturdir, velocidad de movimiento...) */
  effects: ParsedEffect[];
}

// Por el texto en español de la etiqueta (no por referencia: el mismo módulo puede cargarse dos veces).
// Si dos claves comparten texto (Constitución), gana la primera; ninguna de esas cambia el golpe.
const EF_KEY = new Map<string, string>();
for (const [k, v] of Object.entries(EF)) if (!EF_KEY.has((v as Localized).es)) EF_KEY.set((v as Localized).es, k);

type Target = { stat: PowerStat; type?: DamageTypeName; attr?: PowerAttr; pctOnly?: boolean };
/** EF → modificador. Los de tipo y atributo eligen plano o % según el valor ("+15" o "+15%"). */
const EF_MAP: Record<string, Target[]> = {
  danoCortante: [{ stat: 'typeFlat', type: 'cortante' }],
  danoAplastante: [{ stat: 'typeFlat', type: 'aplastante' }],
  danoPunzante: [{ stat: 'typeFlat', type: 'punzante' }],
  fuerza: [{ stat: 'attrFlat', attr: 'STR' }],
  destreza: [{ stat: 'attrFlat', attr: 'DXT' }],
  inteligencia: [{ stat: 'attrFlat', attr: 'INT' }],
  atributoClase: [{ stat: 'classAttrPct', pctOnly: true }],
  bonusDanoArma: [{ stat: 'weaponDmgPct', pctOnly: true }],
  critico: [{ stat: 'critPct', pctOnly: true }],
  // "Chance de crítico del enemigo −X%" es un debuff: baja el crítico del que lo recibe cuando ataca
  criticoRecibido: [{ stat: 'critPct', pctOnly: true }],
  danoCritico: [{ stat: 'critDmgPct', pctOnly: true }],
  velAtaque: [{ stat: 'attackSpeedPct', pctOnly: true }],
  proteccion: [{ stat: 'protPct', pctOnly: true }],
  resFisico: [{ stat: 'resFisico', pctOnly: true }],
  resMagico: [{ stat: 'resMagico', pctOnly: true }],
  resDano: [{ stat: 'resFisico', pctOnly: true }, { stat: 'resMagico', pctOnly: true }],
  resCortante: [{ stat: 'resTipo', type: 'cortante', pctOnly: true }],
  resAplastante: [{ stat: 'resTipo', type: 'aplastante', pctOnly: true }],
  resPunzante: [{ stat: 'resTipo', type: 'punzante', pctOnly: true }],
  danoRangoRecibido: [{ stat: 'rangedTakenPct', pctOnly: true }],
};

/**
 * Efectos que sirven para simular un golpe: daño, atributos, crítico, velocidad de ataque, protección,
 * resistencias y barreras. Un poder sin ninguno de estos no aparece en el Escenario: curaciones, robo de
 * vida, daño puro o en el tiempo (Flecha etérea), rematar (Degollador), control, movimiento, evasión, maná...
 */
const EMULABLE_EF = new Set([
  'danoAtaque', 'danoAtaqueBonus', 'danoCortante', 'danoAplastante', 'danoPunzante', 'danoFuego', 'danoHielo', 'danoRayo',
  'danoHechizos', 'danoCritico', 'critico', 'criticoRecibido', 'bonusDanoArma', 'velAtaque',
  'fuerza', 'destreza', 'inteligencia', 'atributoClase',
  'proteccion', 'resDano', 'resFisico', 'resMagico', 'resCortante', 'resAplastante', 'resPunzante', 'danoRangoRecibido', 'barrera',
]);

/** ¿El poder tiene algún efecto que sirva para simular? */
export function isEmulable(power: Power): boolean {
  return power.efectos.some((f) => EMULABLE_EF.has(EF_KEY.get(f.label.es) ?? ''));
}

/** "+15", "-50%", "+20/25%" (se usa el primero), "—" → número y si es %. */
function parseValue(raw: unknown): { n: number; pct: boolean } | null {
  if (typeof raw !== 'string') return null;
  const m = raw.replace('−', '-').match(/^\s*([+-]?\d+(?:[.,]\d+)?)/);
  if (!m) return null;
  return { n: parseFloat(m[1].replace(',', '.')), pct: raw.includes('%') };
}

function parseEffect(e: PowerEffect): ParsedEffect[] {
  if (e.kind === 'dano' || e.value === true) return [];
  const key = EF_KEY.get(e.label.es);
  const targets = key ? EF_MAP[key] : undefined;
  if (!targets) return [];
  const raw = Array.isArray(e.value) ? e.value : [e.value, e.value, e.value, e.value, e.value];
  const parsed = raw.map(parseValue);
  const first = parsed.find(Boolean);
  if (!first) return [];
  const side = e.kind === 'debuff' ? 'target' : 'self';
  return targets.flatMap((tg) => {
    if (tg.pctOnly && !first.pct) return [];
    const stat: PowerStat = tg.stat === 'typeFlat' && first.pct ? 'typePct' : tg.stat === 'attrFlat' && first.pct ? 'attrPct' : tg.stat;
    return [{
      side, stat, type: tg.type, attr: tg.attr, label: e.label,
      role: ATTACK_STATS.has(stat) ? 'attack' : 'defense',
      values: parsed.map((p) => p?.n ?? 0),
      texts: raw.map((r) => (typeof r === 'string' ? r : '')),
    } satisfies ParsedEffect];
  });
}

function buildEntries(): PowerEntry[] {
  const byKey = new Map<string, PowerEntry>();
  for (const [sub, trainer] of Object.entries(TRAINERS) as [Subclase, (typeof TRAINERS)[Subclase]][]) {
    const clase = claseDe(sub);
    // Las disciplinas de la clase vienen primero y se repiten en las dos subclases
    trainer.disciplinas.forEach((d) => {
      const isClassDiscipline = (Object.values(TRAINERS) as (typeof trainer)[]).filter((t) => t.disciplinas.some((x) => x.id === d.id)).length > 1;
      for (const power of d.poderes) {
        const key = `${d.id}/${power.id}`;
        const existing = byKey.get(key);
        if (existing) { existing.subclases.push(sub); continue; }
        if (!isEmulable(power)) continue;
        const effects = power.efectos.flatMap(parseEffect);
        byKey.set(key, {
          key, power, discipline: d, subclases: [sub], clase,
          who: isClassDiscipline ? clase : sub,
          reachesAllies: power.tipo === 'aura' || (power.rango ?? 0) > 0 || (power.area ?? 0) > 0,
          effects,
        });
      }
    });
  }
  return [...byKey.values()];
}

/** Los poderes que sirven para simular (ver EMULABLE_EF), una vez cada uno. Algunos todavía no se aplican. */
export const POWER_ENTRIES: PowerEntry[] = buildEntries();

/** Grupos del Escenario. En la ofensiva el atacante sos vos; en la defensiva, el enemigo te ataca. */
export type ScenarioGroup = 'propios' | 'aliados' | 'debuffs' | 'enemigo' | 'enemigoAliados';
export type ScenarioSide = 'ofensiva' | 'defensiva';

/** Qué poderes aparecen en cada grupo: todos los que corresponden, se apliquen o no todavía */
export function scenarioEntries(group: ScenarioGroup, mySub: Subclase, enemySub: Subclase): PowerEntry[] {
  const hasKind = (e: PowerEntry, kind: PowerEffect['kind']) => e.power.efectos.some((f) => f.kind === kind);
  switch (group) {
    // Todos los poderes de tu subclase (los de la clase incluidos)
    case 'propios': return POWER_ENTRIES.filter((e) => e.subclases.includes(mySub));
    // Buffs de otras subclases que llegan a un aliado (aura, alcance o área). Los que son solo para uno
    // mismo (Berserk, Coloso) no te los puede dar otro.
    case 'aliados': return POWER_ENTRIES.filter((e) => !e.subclases.includes(mySub) && e.power.tipo !== 'pasivo' && e.reachesAllies && hasKind(e, 'buff'));
    // Todo poder de otra subclase que le pone un debuff al otro (los tuyos ya están en "Tus poderes")
    case 'debuffs': return POWER_ENTRIES.filter((e) => !e.subclases.includes(mySub) && hasKind(e, 'debuff'));
    // Todos los poderes de la subclase enemiga
    case 'enemigo': return POWER_ENTRIES.filter((e) => e.subclases.includes(enemySub));
    // Compañeros del enemigo: sus buffs que le llegan y sus debuffs sobre vos
    case 'enemigoAliados': return POWER_ENTRIES.filter((e) => !e.subclases.includes(enemySub)
      && ((e.power.tipo !== 'pasivo' && e.reachesAllies && hasKind(e, 'buff')) || hasKind(e, 'debuff')));
  }
}

const atkSelf = (f: ParsedEffect) => f.side === 'self' && f.role === 'attack';
const defSelf = (f: ParsedEffect) => f.side === 'self' && f.role === 'defense';
const atkOnOther = (f: ParsedEffect) => f.side === 'target' && f.role === 'attack';
const defOnOther = (f: ParsedEffect) => f.side === 'target' && f.role === 'defense';

/**
 * Efectos de un poder que cuentan en un grupo. Ofensiva: vos y tus aliados suben tu golpe y bajan la
 * defensa del enemigo; el enemigo sube su defensa y te baja el golpe. Defensiva: al revés.
 */
const GROUP_EFFECTS: Record<ScenarioSide, Record<ScenarioGroup, (f: ParsedEffect) => boolean>> = {
  ofensiva: {
    propios: (f) => atkSelf(f) || defOnOther(f),
    aliados: atkSelf,
    debuffs: defOnOther,
    enemigo: (f) => defSelf(f) || atkOnOther(f),
    enemigoAliados: (f) => defSelf(f) || atkOnOther(f),
  },
  defensiva: {
    propios: (f) => defSelf(f) || atkOnOther(f),
    aliados: defSelf,
    debuffs: atkOnOther,
    enemigo: (f) => atkSelf(f) || defOnOther(f),
    enemigoAliados: (f) => atkSelf(f) || defOnOther(f),
  },
};

/** Grupos de aliados: un buff solo cuenta si llega a un compañero (no los que son para uno mismo) */
const ALLY_GROUPS = new Set<ScenarioGroup>(['aliados', 'debuffs', 'enemigoAliados']);

export function groupEffects(group: ScenarioGroup, entry: PowerEntry, side: ScenarioSide = 'ofensiva'): ParsedEffect[] {
  const allyBuffOk = entry.power.tipo !== 'pasivo' && entry.reachesAllies;
  return entry.effects.filter((f) => GROUP_EFFECTS[side][group](f) && (!ALLY_GROUPS.has(group) || f.side === 'target' || allyBuffOk));
}

/** Suma un efecto al nivel dado en los modificadores del atacante o del defensor */
function addEffect(f: ParsedEffect, level: number, atk: AttackerMods, def: DefenderMods) {
  const v = f.values[Math.min(5, Math.max(1, level)) - 1] ?? 0;
  if (!v) return;
  switch (f.stat) {
    case 'typeFlat': if (f.type) atk.typeFlat[f.type] = (atk.typeFlat[f.type] || 0) + v; break;
    case 'typePct': if (f.type) atk.typePct[f.type] = (atk.typePct[f.type] || 0) + v; break;
    case 'attrFlat': if (f.attr) atk.attrFlat[f.attr] = (atk.attrFlat[f.attr] || 0) + v; break;
    case 'attrPct': if (f.attr) atk.attrPct[f.attr] = (atk.attrPct[f.attr] || 0) + v; break;
    case 'classAttrPct': atk.classAttrPct += v; break;
    case 'weaponDmgPct': atk.weaponDmgPct += v; break;
    case 'critPct': atk.critPct += v; break;
    case 'critDmgPct': atk.critDmgPct += v; break;
    case 'attackSpeedPct': atk.attackSpeedPct += v; break;
    case 'protPct': def.protPct += v; break;
    case 'resFisico': def.resFisico += v; break;
    case 'resMagico': def.resMagico += v; break;
    case 'resTipo': if (f.type) def.resTipo[f.type] = (def.resTipo[f.type] || 0) + v; break;
    case 'rangedTakenPct': def.rangedTakenPct += v; break;
  }
}

export interface ActivePower { group: ScenarioGroup; entry: PowerEntry; level: number }

/**
 * Modificadores totales del que ataca y del que defiende con los poderes prendidos. Los efectos de ataque
 * siempre van al atacante y los de defensa al defensor, así sirve para las dos pestañas.
 */
export function scenarioMods(active: ActivePower[], side: ScenarioSide = 'ofensiva'): { attacker: AttackerMods; defender: DefenderMods } {
  const attacker = emptyAttackerMods();
  const defender = emptyDefenderMods();
  for (const { group, entry, level } of active) {
    if (level <= 0) continue;
    for (const f of groupEffects(group, entry, side)) addEffect(f, level, attacker, defender);
  }
  return { attacker, defender };
}

/** ¿Los modificadores cambian algo? */
export function hasMods({ attacker, defender }: { attacker: AttackerMods; defender: DefenderMods }): boolean {
  const any = (o: object): boolean => Object.values(o).some((v) => (typeof v === "number" ? v !== 0 : any(v as object)));
  return any(attacker) || any(defender);
}

/**
 * Armadura del enemigo con los poderes del Escenario: protección % (sus buffs y tus debuffs), resistencias
 * y daño a distancia recibido. Las resistencias que quedan negativas no suman daño (el motor solo
 * aplica resistencias positivas).
 */
export function applyDefenderMods(armorSet: ArmorSet, mods: DefenderMods): ArmorSet {
  const typeResistance = { ...armorSet.typeResistance };
  for (const [t, v] of Object.entries(mods.resTipo)) {
    if (v) typeResistance[t as DamageTypeName] = (typeResistance[t as DamageTypeName] || 0) + v;
  }
  return {
    ...armorSet,
    bonusArmaduraPct: armorSet.bonusArmaduraPct + mods.protPct,
    generalResistance: {
      fisico: armorSet.generalResistance.fisico + mods.resFisico,
      magico: armorSet.generalResistance.magico + mods.resMagico,
    },
    typeResistance,
    rangedDmgReductionPct: armorSet.rangedDmgReductionPct - mods.rangedTakenPct,
  };
}
