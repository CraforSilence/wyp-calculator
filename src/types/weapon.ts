import type { Clase, Subclase } from './character';

export type DamageTypeName =
  | 'punzante' | 'aplastante' | 'cortante'
  | 'electrico' | 'hielo' | 'fuego';

/** Tipos de muesca no-dano (modificadores de velocidad) */
export type MuescaSpeedType = 'attackSpeed' | 'castSpeed';

/** Una muesca puede dar dano de un tipo, o velocidad de ataque/invocacion */
export type MuescaType = DamageTypeName | MuescaSpeedType;

/** Atributos que puede dar un arma. Solo suma daño el stat principal de la subclase. */
export type WeaponAttr = 'STR' | 'DXT' | 'INT' | 'CON' | 'FOC';

export type Velocidad = 'lenta' | 'media' | 'rapida';
export type Rareza = 'Épica' | 'Mágica' | 'Legendaria' | 'Arcana' | 'Artesano';
export type Subcategoria =
  | 'Lanza' | 'Maza' | 'Espada' | 'Hacha'
  | 'Martillo' | 'Florin' | 'Garrote'
  | 'Arco Corto' | 'Arco Largo' | 'Baculo';

export interface Weapon {
  id: string;
  nombre: string;
  clase: Clase;
  /** Solo si el tooltip pide una subclase puntual ("Requiere Bárbaro"); sin definir = cualquiera de la clase */
  subclase?: Subclase;
  subcategoria: Subcategoria;
  rareza: Rareza;
  velocidad: Velocidad;
  /** Legacy: bonus al stat principal de la clase del arma. Se ignora si hay `atributos`. */
  bonusStat: number;
  /** Fuerza, Destreza, Inteligencia, Constitucion y Concentracion que da el arma */
  atributos?: Partial<Record<WeaponAttr, number>>;
  bonusAtributo: number;
  critChanceExtra: number;
  critDmgExtra: number;
  attackSpeedPct: number;
  /** % de velocidad de invocación que da el arma como bonus (opcional: armas viejas no lo traen) */
  castSpeedPct?: number;
  atributoClasePct: number;
  tiposDano: Partial<Record<DamageTypeName, [number, number]>>;
  bonusDano: Partial<Record<DamageTypeName, number>>;
  /** Total por tipo: lo que usa el cálculo */
  muescas: Partial<Record<MuescaType, number>>;
  /** Cada muesca en su slot, para mostrarlas y editarlas por separado (opcional: armas viejas no la traen) */
  muescasLista?: { tipo: MuescaType; valor: number }[];
  notas: string;
  /** Miniatura del juego (con su marco), si la hay: '/armas/<nombre>.webp' */
  icon?: string;
  isDefault?: boolean;
  createdAt: string;
}

export type WeaponMode = '2manos' | 'duales';

export interface ArrowSet {
  nombre: string;
  tiposDano: Partial<Record<DamageTypeName, [number, number]>>;
  bonusStat: number;
  critChanceExtra: number;
  critDmgExtra: number;
  bonusDano: Partial<Record<DamageTypeName, number>>;
}

export interface WeaponCalcResult {
  nombre: string;
  danoMin: number;
  danoMax: number;
  danoPromedio: number;
  critTotalPct: number;
  /** "Chance de critico %" sumado (arma, flechas, joyeria): multiplica el critico base */
  critBonusPct: number;
  critMult: number;
  velBase: number;
  attackSpeedPct: number;
  /** De donde sale attackSpeedPct: propio del arma, muescas de vel. ataque y joyeria */
  attackSpeedSources: { arma: number; muescas: number; joyeria: number; poderes?: number };
  castSpeedPct: number;
  velEfectiva: number;
  golpesPorSeg: number;
  dpsEfectivo: number;
  riposteDmg: number | null;
  impactoVigoroso: { min: number; max: number; prom: number } | null;
  cruzDelSur: { min: number; max: number; prom: number } | null;
  desglose: Record<string, [number, number]>;
  specialDamagePerType: Record<string, number>;
  /** Pasos intermedios del calculo, para mostrar de donde sale el dano */
  pasos: DamageSteps;
}

export interface DamageSteps {
  mainStat: 'STR' | 'DXT' | 'INT';
  /** Stat principal: base × (1 + atributo de clase %) + joyería + armadura + arma */
  statEfectivo: number;
  /** De dónde sale el stat principal (para mostrar la cuenta) */
  statPartes?: { base: number; pct: number; joyeria: number; armadura: number; arma: number };
  attributeMultiplier: number;
  /** (stat - 20) x multiplicador + bonus de atributo del arma; se reparte entre los tipos */
  bonusAtributo: number;
  /** Dano base del arma (con % de dano de arma de la joyeria) */
  danoBase: [number, number];
  /** Daño +X del arma y de las flechas */
  bonusPlano: number;
  /** Muescas y joyeria: solo los reduce el PF */
  especial: number;
}
