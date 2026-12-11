/**
 * Simulador de la Caja de Equipamiento: Armas (sección /equipamiento).
 *
 * Reglas del juego (confirmadas por el usuario con capturas, 2026-12-03):
 * - Cada slot es un grupo y en cada grupo se elige uno solo:
 *   1 = daño físico, 2 = daño mágico, 3 = stat / utilidad, 4 = extra de la Legendaria.
 * - Legendaria: los 4 slots son obligatorios y se pueden marcar hasta 2 como elevables.
 * - Épica: no tiene el slot 4 y se puede marcar 1 solo elevable.
 * - El elevable se sube 3 veces hasta el máximo; acá solo se muestra "(Elevable a +X)" como el juego.
 * - "Chance de crítico +10%" lo traen todas las armas, aparte de los modificadores.
 * - Las tres cajas (guerreros, arcos, báculos) tienen los mismos grupos; cambia el stat de la clase
 *   (Fuerza / Destreza / Inteligencia) y en báculos el extra trae Maná % en vez de Daño crítico.
 *
 * Los valores base / máximo salen de EQUIPMENT_BOXES (la tabla de la misma sección), así no hay
 * dos copias de los números.
 */

import type { Clase } from '@/types/character';
import type { DamageTypeName, Subcategoria, Velocidad, WeaponAttr } from '@/types/weapon';
import { EQUIPMENT_BOXES, type BoxModifier } from './equipment-boxes';
import { CRAFT_FAMILIES, QUALITIES, RARITIES, craftDamage } from './crafting';

/** Qué toca en el arma cada modificador. */
export type ForgeEffect =
  | { kind: 'dano'; tipo: DamageTypeName }
  | { kind: 'attr'; attr: WeaponAttr }
  | { kind: 'crit' | 'critDmg' | 'atkSpeed' | 'castSpeed' | 'attrPct' }
  /** Se muestra en el tooltip pero el motor de daño no lo usa (salud, maná). */
  | { kind: 'none' };

export type ForgeOption = {
  id: string;
  /** Nombre tal cual el desplegable del juego. */
  label: string;
  base: number;
  max: number;
  pct?: boolean;
  effect: ForgeEffect;
};

export type ForgeSlot = {
  label: string;
  /** Solo existe en la Legendaria. */
  legendaryOnly?: boolean;
  options: ForgeOption[];
};

export type ForgeRarity = 'Legendaria' | 'Épica';
export const FORGE_RARITIES: { name: ForgeRarity; elevables: number }[] = [
  { name: 'Legendaria', elevables: 2 },
  { name: 'Épica', elevables: 1 },
];

export type ForgeBase = {
  id: string;
  nombre: string;
  nivel: number;
  tipoItem: string;
  subcategoria: Subcategoria;
  velocidad: Velocidad;
  rango: number;
  durabilidad: number;
  peso: number;
  tiposDano: Partial<Record<DamageTypeName, [number, number]>>;
  /** Material y calidad con los que sale de la caja (de acá sale el "Daño (+X)"). */
  material: string;
  calidad: string;
};

export type ForgeBox = {
  /** id de la caja en EQUIPMENT_BOXES */
  boxId: string;
  craftFamily: 'guerrero' | 'arco' | 'baculo';
  /** Material al que se mejora para la versión "al máximo". */
  maxMaterial: string;
  /** Chance de crítico que traen todas las armas. */
  critFijo: number;
  claseRequerida: Clase;
  /** Ítems base confirmados con capturas. Vacío = todavía no hay armas cargadas de esa caja. */
  bases: ForgeBase[];
  slots: ForgeSlot[];
};

function boxMod(boxId: string, name: string, legendary = false): BoxModifier {
  const box = EQUIPMENT_BOXES.find((b) => b.id === boxId);
  const m = box?.modifiers.find((x) => x.name === name && !!x.legendary === legendary);
  if (!m) throw new Error(`Modificador "${name}" no está en la caja ${boxId}`);
  return m;
}

function opt(boxId: string, id: string, label: string, boxName: string, effect: ForgeEffect, legendary = false): ForgeOption {
  const m = boxMod(boxId, boxName, legendary);
  return { id, label, base: m.base, max: m.max, pct: m.pct, effect };
}

/** Los dos slots de daño son iguales en las tres cajas; cambia solo el valor (sale de la tabla). */
function damageSlots(boxId: string): ForgeSlot[] {
  const dano = (tipo: DamageTypeName, label: string) =>
    opt(boxId, tipo, label, 'Daño físico/mágico', { kind: 'dano', tipo });
  return [
    {
      label: 'Daño físico',
      options: [dano('cortante', 'Daño cortante'), dano('aplastante', 'Daño aplastante'), dano('punzante', 'Daño punzante')],
    },
    {
      label: 'Daño mágico',
      options: [dano('fuego', 'Daño de fuego'), dano('hielo', 'Daño de hielo'), dano('electrico', 'Daño eléctrico')],
    },
  ];
}

/** Slot 3: el stat de la clase (Fuerza / Destreza / Inteligencia), concentración, crítico y velocidades. */
function statSlot(boxId: string, mainStat: { id: string; label: string; attr: WeaponAttr }, extra: ForgeOption[] = []): ForgeSlot {
  return {
    label: 'Stat',
    options: [
      opt(boxId, mainStat.id, mainStat.label, mainStat.label, { kind: 'attr', attr: mainStat.attr }),
      opt(boxId, 'foc', 'Concentración', 'Concentración', { kind: 'attr', attr: 'FOC' }),
      ...extra,
      opt(boxId, 'crit', 'Chance de crítico', 'Chance de crítico', { kind: 'crit' }),
      opt(boxId, 'atk', 'Velocidad de ataque', 'Velocidad de ataque', { kind: 'atkSpeed' }),
      opt(boxId, 'cast', 'Velocidad de invocación', 'Velocidad de invocación', { kind: 'castSpeed' }),
    ],
  };
}

const ARCOS = 'arcos';
const GUERREROS = 'armas-guerreros';
const BACULOS = 'baculos';

export const FORGE_BOXES: ForgeBox[] = [
  {
    boxId: GUERREROS,
    craftFamily: 'guerrero',
    maxMaterial: 'Xymerald',
    critFijo: 10,
    claseRequerida: 'Guerrero',
    bases: [],
    slots: [
      ...damageSlots(GUERREROS),
      statSlot(GUERREROS, { id: 'str', label: 'Fuerza', attr: 'STR' }),
      {
        label: 'Extra Legendaria',
        legendaryOnly: true,
        options: [
          opt(GUERREROS, 'critdmg', 'Daño crítico', 'Daño crítico', { kind: 'critDmg' }, true),
          opt(GUERREROS, 'attrpct', 'Atributo de clase', 'Atributo de clase', { kind: 'attrPct' }, true),
          opt(GUERREROS, 'critL', 'Chance de crítico', 'Chance de crítico', { kind: 'crit' }, true),
        ],
      },
    ],
  },
  {
    boxId: ARCOS,
    craftFamily: 'arco',
    maxMaterial: 'Lámina de Xymerald',
    critFijo: 10,
    claseRequerida: 'Arquero',
    bases: [
      {
        id: 'arco-largo-ancestros-56',
        nombre: 'Arco largo de los Ancestros',
        nivel: 56,
        tipoItem: 'Arcos largos',
        subcategoria: 'Arco Largo',
        velocidad: 'media',
        rango: 30,
        durabilidad: 168,
        peso: 8,
        // Un solo tipo; por el ícono (flecha) sería punzante. Sin confirmar.
        tiposDano: { punzante: [85, 120] },
        material: 'Madera fina',
        calidad: 'Maestre',
      },
      {
        id: 'arco-largo-ancestros-59',
        nombre: 'Arco largo de los Ancestros',
        nivel: 59,
        tipoItem: 'Arcos largos',
        subcategoria: 'Arco Largo',
        velocidad: 'media',
        rango: 30,
        durabilidad: 174,
        peso: 8,
        // Tipos leídos de los íconos del tooltip (sin confirmar): primero cortante, después punzante.
        tiposDano: { cortante: [23, 38], punzante: [65, 89] },
        material: 'Madera fina',
        calidad: 'Maestre',
      },
    ],
    slots: [
      ...damageSlots(ARCOS),
      statSlot(ARCOS, { id: 'dxt', label: 'Destreza', attr: 'DXT' }),
      {
        label: 'Extra Legendaria',
        legendaryOnly: true,
        options: [
          opt(ARCOS, 'critdmg', 'Daño crítico', 'Daño crítico', { kind: 'critDmg' }, true),
          opt(ARCOS, 'attrpct', 'Atributo de clase', 'Atributo de clase', { kind: 'attrPct' }, true),
          opt(ARCOS, 'critL', 'Chance de crítico', 'Chance de crítico', { kind: 'crit' }, true),
        ],
      },
    ],
  },
  {
    boxId: BACULOS,
    craftFamily: 'baculo',
    maxMaterial: 'Lámina de Xymerald',
    critFijo: 10,
    claseRequerida: 'Mago',
    bases: [],
    slots: [
      ...damageSlots(BACULOS),
      // La tabla de la caja de báculos trae Salud; se pone en el grupo del stat (sin confirmar).
      statSlot(BACULOS, { id: 'int', label: 'Inteligencia', attr: 'INT' }, [
        opt(BACULOS, 'salud', 'Salud', 'Salud', { kind: 'none' }),
      ]),
      {
        label: 'Extra Legendaria',
        legendaryOnly: true,
        options: [
          // En báculos el extra trae Maná % en lugar de Daño crítico (tabla de la caja).
          opt(BACULOS, 'manapct', 'Maná', 'Maná', { kind: 'none' }, true),
          opt(BACULOS, 'attrpct', 'Atributo de clase', 'Atributo de clase', { kind: 'attrPct' }, true),
          opt(BACULOS, 'critL', 'Chance de crítico', 'Chance de crítico', { kind: 'crit' }, true),
        ],
      },
    ],
  },
];

/** "Daño (+X)" del arma según material, calidad y rareza (tabla de /crafteo). */
export function forgeWeaponDamage(box: ForgeBox, material: string, calidad: string, rareza: ForgeRarity): number {
  const fam = CRAFT_FAMILIES.find((f) => f.id === box.craftFamily)!;
  const mat = fam.materials.find((m) => m.name === material);
  const q = QUALITIES.find((x) => x.name === calidad);
  const r = RARITIES.find((x) => x.name === rareza);
  if (!mat || !q || !r) return 0;
  return craftDamage(fam, mat.base, q.bonus, r.bonus);
}

export const formatForgeValue = (o: ForgeOption, v: number) => `+${v}${o.pct ? '%' : ''}`;
