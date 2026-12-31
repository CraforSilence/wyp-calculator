import { ALL_DAMAGE_TYPES, DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import { getWeaponAttributes, weaponAttrFromLabel, WEAPON_ATTR_LABELS } from '@/lib/weaponAttributes';
import { cleanMuescas, sumMuescas } from '@/lib/muescas';
import type { ArrowSet, DamageTypeName, MuescaType, Weapon, WeaponAttr } from '@/types/weapon';

/**
 * Un arma (o unas flechas) como filas de formulario, y la vuelta. Lo comparten el formulario de
 * /armas y el del Build.
 */
export interface DamageRow {
  tipo: DamageTypeName;
  min: number;
  max: number;
}

export interface BonusRow {
  tipo: string;
  valor: number;
}

/** `tipo: ''` = slot de muesca vacio. */
export interface MuescaRow {
  tipo: MuescaType | '';
  valor: number;
}

type PerDamage<T> = Partial<Record<DamageTypeName, T>>;

const damageLabel = (dt: DamageTypeName) => `Dano ${DAMAGE_TYPE_LABELS[dt]}`;

export const WEAPON_BONUS_TYPES = [
  'Fuerza', 'Destreza', 'Inteligencia', 'Constitucion', 'Concentracion',
  'Chance de critico %', 'Dano critico %',
  'Vel ataque %', 'Vel invocacion %', 'Atributo de clase %',
  ...ALL_DAMAGE_TYPES.map(damageLabel),
];

export const ARROW_BONUS_TYPES = ['Destreza', 'Chance de critico %', 'Dano critico %', ...ALL_DAMAGE_TYPES.map(damageLabel)];

export const EMPTY_DAMAGE_ROW: DamageRow = { tipo: 'punzante', min: 0, max: 0 };

export function damageRowsOf(item?: Pick<Weapon, 'tiposDano'> | null): DamageRow[] {
  const entries = Object.entries(item?.tiposDano ?? {});
  if (entries.length === 0) return [EMPTY_DAMAGE_ROW];
  return entries.map(([tipo, [min, max]]) => ({ tipo: tipo as DamageTypeName, min, max }));
}

function bonusDanoRows(bonusDano: PerDamage<number>): BonusRow[] {
  return Object.entries(bonusDano).flatMap(([tipo, valor]) => (valor ? [{ tipo: damageLabel(tipo as DamageTypeName), valor }] : []));
}

export function bonusRowsOf(w?: Weapon | null): BonusRow[] {
  if (!w) return [];
  const rows: BonusRow[] = [];
  for (const [attr, valor] of Object.entries(getWeaponAttributes(w))) {
    if (valor) rows.push({ tipo: WEAPON_ATTR_LABELS[attr as WeaponAttr], valor });
  }
  if (w.critChanceExtra > 0) rows.push({ tipo: 'Chance de critico %', valor: w.critChanceExtra });
  if (w.critDmgExtra > 0) rows.push({ tipo: 'Dano critico %', valor: w.critDmgExtra });
  if (w.attackSpeedPct > 0) rows.push({ tipo: 'Vel ataque %', valor: w.attackSpeedPct });
  if ((w.castSpeedPct ?? 0) > 0) rows.push({ tipo: 'Vel invocacion %', valor: w.castSpeedPct! });
  if (w.atributoClasePct > 0) rows.push({ tipo: 'Atributo de clase %', valor: w.atributoClasePct });
  return [...rows, ...bonusDanoRows(w.bonusDano)];
}

export function arrowBonusRowsOf(a: ArrowSet): BonusRow[] {
  const rows: BonusRow[] = [];
  if (a.bonusStat > 0) rows.push({ tipo: 'Destreza', valor: a.bonusStat });
  if (a.critChanceExtra > 0) rows.push({ tipo: 'Chance de critico %', valor: a.critChanceExtra });
  if (a.critDmgExtra > 0) rows.push({ tipo: 'Dano critico %', valor: a.critDmgExtra });
  return [...rows, ...bonusDanoRows(a.bonusDano)];
}

function tiposDanoOf(rows: DamageRow[]): PerDamage<[number, number]> {
  const tiposDano: PerDamage<[number, number]> = {};
  for (const row of rows) {
    if (row.max > 0) tiposDano[row.tipo] = [row.min, row.max];
  }
  return tiposDano;
}

/** Si la fila es "Dano Fuego" (o de otro tipo), la anota en `bonusDano`. */
function addBonusDano(bonusDano: PerDamage<number>, row: BonusRow) {
  const dmgType = ALL_DAMAGE_TYPES.find((dt) => damageLabel(dt) === row.tipo);
  if (dmgType) bonusDano[dmgType] = row.valor;
}

/** Los datos del arma que salen de las filas del formulario. */
export function rowsToWeapon(damageRows: DamageRow[], bonusRows: BonusRow[], muescaRows: MuescaRow[]) {
  let critChanceExtra = 0, critDmgExtra = 0, attackSpeedPct = 0, castSpeedPct = 0, atributoClasePct = 0;
  const bonusDano: PerDamage<number> = {};
  const atributos: Partial<Record<WeaponAttr, number>> = {};
  for (const row of bonusRows) {
    const attr = weaponAttrFromLabel(row.tipo);
    if (attr) {
      atributos[attr] = (atributos[attr] || 0) + row.valor;
      continue;
    }
    switch (row.tipo) {
      case 'Chance de critico %': critChanceExtra = row.valor; break;
      case 'Dano critico %': critDmgExtra = row.valor; break;
      case 'Vel ataque %': attackSpeedPct = row.valor; break;
      case 'Vel invocacion %': castSpeedPct = row.valor; break;
      case 'Atributo de clase %': atributoClasePct = row.valor; break;
      default: addBonusDano(bonusDano, row);
    }
  }
  return {
    bonusStat: 0, atributos, critChanceExtra, critDmgExtra, attackSpeedPct, castSpeedPct, atributoClasePct,
    tiposDano: tiposDanoOf(damageRows), bonusDano,
    muescas: sumMuescas(muescaRows), muescasLista: cleanMuescas(muescaRows),
  };
}

export function rowsToArrows(damageRows: DamageRow[], bonusRows: BonusRow[]): Omit<ArrowSet, 'nombre'> {
  let bonusStat = 0, critChanceExtra = 0, critDmgExtra = 0;
  const bonusDano: PerDamage<number> = {};
  for (const row of bonusRows) {
    switch (row.tipo) {
      case 'Destreza': bonusStat = row.valor; break;
      case 'Chance de critico %': critChanceExtra = row.valor; break;
      case 'Dano critico %': critDmgExtra = row.valor; break;
      default: addBonusDano(bonusDano, row);
    }
  }
  return { tiposDano: tiposDanoOf(damageRows), bonusStat, critChanceExtra, critDmgExtra, bonusDano };
}
