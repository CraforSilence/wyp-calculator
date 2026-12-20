import type { DamageTypeName } from './weapon';

export type PowerAttr = 'STR' | 'DXT' | 'INT';

/**
 * Lo que los poderes (tuyos, de aliados o debuffs del enemigo) le cambian al que ataca.
 * Cada campo entra en su paso de Formulas.md: ver calcWeaponDamage.
 */
export interface AttackerMods {
  /** Paso 1a: "Daño cortante +75" — solo en los tipos que ya tiene el arma */
  typeFlat: Partial<Record<DamageTypeName, number>>;
  /** Paso 1b: "Daño aplastante +15%" sobre el daño del tipo del paso 1a (incluye las líneas "Daño +X", como manda Formulas.md) */
  typePct: Partial<Record<DamageTypeName, number>>;
  /** Fuerza, Destreza o Inteligencia planas: se suman después del % */
  attrFlat: Partial<Record<PowerAttr, number>>;
  /** % de un atributo ("Fuerza +50%"): sube el atributo base, como el Atributo de Clase */
  attrPct: Partial<Record<PowerAttr, number>>;
  /** "Atributo principal de la clase +15%" */
  classAttrPct: number;
  /** Paso 3b: "Bonus de daño del arma %" (estimado: falta medirlo en el juego) */
  weaponDmgPct: number;
  /** Chance de crítico %: multiplica el crítico base, igual que la del arma */
  critPct: number;
  /** Daño crítico % */
  critDmgPct: number;
  /** Velocidad de ataque % */
  attackSpeedPct: number;
}

/** Lo que los poderes le cambian al que recibe el golpe. */
export interface DefenderMods {
  /** Protección %: se suma a la Armadura % (los debuffs la bajan) */
  protPct: number;
  resFisico: number;
  resMagico: number;
  resTipo: Partial<Record<DamageTypeName, number>>;
  /** "Daño a distancia recibido −30%": negativo = recibe menos */
  rangedTakenPct: number;
}

export function emptyAttackerMods(): AttackerMods {
  return { typeFlat: {}, typePct: {}, attrFlat: {}, attrPct: {}, classAttrPct: 0, weaponDmgPct: 0, critPct: 0, critDmgPct: 0, attackSpeedPct: 0 };
}

export function emptyDefenderMods(): DefenderMods {
  return { protPct: 0, resFisico: 0, resMagico: 0, resTipo: {}, rangedTakenPct: 0 };
}
