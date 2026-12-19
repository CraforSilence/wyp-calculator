import type { ArmorBonus, ArmorPiece, ArmorSlot, DefaultArmorSet } from '@/types/armor';

const MAGNANTIAS_CABALLERO_PF = {
  cortante: 'Mala' as const,
  punzante: 'Mala' as const,
  aplastante: 'Mala' as const,
  fuego: 'Buena' as const,
  hielo: 'Buena' as const,
  electrico: 'Buena' as const,
};

const MAGNANTIAS_BARBARO_PF = {
  cortante: 'Mala' as const,
  punzante: 'Mala' as const,
  aplastante: 'Mala' as const,
  fuego: 'Buena' as const,
  hielo: 'Buena' as const,
  electrico: 'Buena' as const,
};

const MAGNANTIAS_TIRADOR_PF = {
  cortante: 'Normal' as const,
  punzante: 'Mala' as const,
  aplastante: 'Normal' as const,
  fuego: 'Buena' as const,
  hielo: 'Buena' as const,
  electrico: 'Mala' as const,
};

const MAGNANTIAS_CAZADOR_PF = {
  cortante: 'Normal' as const,
  punzante: 'Mala' as const,
  aplastante: 'Normal' as const,
  fuego: 'Buena' as const,
  hielo: 'Buena' as const,
  electrico: 'Mala' as const,
};

const MAGNANTIAS_BRUJO_PF = {
  cortante: 'Buena' as const,
  punzante: 'Buena' as const,
  aplastante: 'Buena' as const,
  fuego: 'Mala' as const,
  hielo: 'Mala' as const,
  electrico: 'Mala' as const,
};

const MAGNANTIAS_CONJURADOR_PF = {
  cortante: 'Buena' as const,
  punzante: 'Buena' as const,
  aplastante: 'Buena' as const,
  fuego: 'Mala' as const,
  hielo: 'Mala' as const,
  electrico: 'Mala' as const,
};

// Set Thorkul (capturas del juego, 2026-12-19). A CONFIRMAR: puede cambiar antes de salir; sirve para comparar.
// Mismas piezas para guerreros y arqueros (Acero fino, 235 +9) y magos (Tejido fino, 235 +7); el "atributo de
// subclase" de cada pieza se carga como el atributo concreto, por eso va un set por subclase.
const THORKUL_PF = {
  cortante: 'Normal' as const,
  punzante: 'Normal' as const,
  aplastante: 'Normal' as const,
  fuego: 'Muy Mala' as const,
  hielo: 'Muy Buena' as const,
  electrico: 'Mala' as const,
};

type AtributoSubclase = 'fuerza' | 'constitucion' | 'destreza' | 'inteligencia';

function thorkulPiece(slot: ArmorSlot, bcmt: number, bonuses: ArmorBonus[]): ArmorPiece {
  return { slot, pba: 235, bcmt, protectionFactors: { ...THORKUL_PF }, bonusProteccionPct: {}, bonuses, upgrades: [] };
}

/** Piezas de guerrero/arquero: atributo, daño melee recibido y velocidad de ataque (3 en pechera y casco, 2 el resto). */
function thorkulFisico(attr: AtributoSubclase): Partial<Record<ArmorSlot, ArmorPiece>> {
  const p = (slot: ArmorSlot, v: number) => thorkulPiece(slot, 9, [
    { type: attr, value: v }, { type: 'reduccionMelee', value: v }, { type: 'velocidadAtaque', value: v },
  ]);
  return { pechera: p('pechera', 3), hombreras: p('hombreras', 2), guanteletes: p('guanteletes', 2), perneras: p('perneras', 2), casco: p('casco', 3) };
}

/** Piezas de mago: atributo, velocidad de invocación y daño melee recibido (túnica 5, sombrero 3, guantes y brazalete 2). */
function thorkulMago(): Partial<Record<ArmorSlot, ArmorPiece>> {
  const p = (slot: ArmorSlot, v: number) => thorkulPiece(slot, 7, [
    { type: 'inteligencia', value: v }, { type: 'velocidadIncantacion', value: v }, { type: 'reduccionMelee', value: v },
  ]);
  return { tunica: p('tunica', 5), casco: p('casco', 3), guanteletes: p('guanteletes', 2), brazalete: p('brazalete', 2) };
}

const THORKUL_RESIST_FRIO: ArmorBonus = { type: 'resistirHielo', value: -5 };

export const DEFAULT_ARMOR_SETS: DefaultArmorSet[] = [
  {
    id: 'magnantias-caballero',
    familia: 'magnanitas',
    rareza: 'Artesano',
    nombre: 'Set de Magnanitas de Caballero',
    clase: 'Guerrero',
    subclase: 'Caballero',
    pieces: {
      pechera: {
        slot: 'pechera',
        pba: 255, bcmt: 17,
        protectionFactors: { ...MAGNANTIAS_CABALLERO_PF },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      casco: {
        slot: 'casco',
        pba: 255, bcmt: 17,
        protectionFactors: { ...MAGNANTIAS_CABALLERO_PF },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      perneras: {
        slot: 'perneras',
        pba: 255, bcmt: 17,
        protectionFactors: { ...MAGNANTIAS_CABALLERO_PF },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      hombreras: {
        slot: 'hombreras',
        pba: 255, bcmt: 17,
        protectionFactors: { ...MAGNANTIAS_CABALLERO_PF },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      guanteletes: {
        slot: 'guanteletes',
        pba: 255, bcmt: 17,
        protectionFactors: { ...MAGNANTIAS_CABALLERO_PF },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      escudo: {
        slot: 'escudo',
        pba: 255, bcmt: 17,
        protectionFactors: { ...MAGNANTIAS_CABALLERO_PF },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
    },
    bonusConjunto: [
      { type: 'armaduraPct', value: 10 },
      { type: 'constitucion', value: 10 },
    ],
  },
  {
    id: 'magnantias-barbaro',
    familia: 'magnanitas',
    rareza: 'Artesano',
    nombre: 'Set de Magnanitas de Bárbaro',
    clase: 'Guerrero',
    subclase: 'Bárbaro',
    pieces: {
      pechera: { slot: 'pechera', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BARBARO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      casco: { slot: 'casco', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BARBARO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      perneras: { slot: 'perneras', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BARBARO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BARBARO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BARBARO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'critChance', value: 10 },
      { type: 'fuerza', value: 10 },
    ],
  },
  {
    id: 'magnantias-tirador',
    familia: 'magnanitas',
    rareza: 'Artesano',
    nombre: 'Set de Magnanitas de Tirador',
    clase: 'Arquero',
    subclase: 'Tirador',
    pieces: {
      pechera: { slot: 'pechera', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_TIRADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      casco: { slot: 'casco', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_TIRADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      perneras: { slot: 'perneras', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_TIRADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_TIRADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_TIRADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'rangoAtaque', value: 10 },
      { type: 'destreza', value: 12 },
    ],
  },
  {
    id: 'magnantias-cazador',
    familia: 'magnanitas',
    rareza: 'Artesano',
    nombre: 'Set de Magnanitas de Cazador',
    clase: 'Arquero',
    subclase: 'Cazador',
    pieces: {
      pechera: { slot: 'pechera', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CAZADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      casco: { slot: 'casco', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CAZADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      perneras: { slot: 'perneras', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CAZADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CAZADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CAZADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'rangoAtaque', value: 12 },
      { type: 'destreza', value: 10 },
    ],
  },
  {
    id: 'magnantias-brujo',
    familia: 'magnanitas',
    rareza: 'Artesano',
    nombre: 'Set de Magnanitas de Brujo',
    clase: 'Mago',
    subclase: 'Brujo',
    pieces: {
      tunica: { slot: 'tunica', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BRUJO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      casco: { slot: 'casco', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BRUJO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BRUJO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      brazalete: { slot: 'brazalete', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_BRUJO_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'velocidadIncantacion', value: 15 },
      { type: 'inteligencia', value: 10 },
    ],
  },
  {
    id: 'magnantias-conjurador',
    familia: 'magnanitas',
    rareza: 'Artesano',
    nombre: 'Set de Magnanitas de Conjurador',
    clase: 'Mago',
    subclase: 'Conjurador',
    pieces: {
      tunica: { slot: 'tunica', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CONJURADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      casco: { slot: 'casco', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CONJURADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CONJURADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      brazalete: { slot: 'brazalete', pba: 255, bcmt: 17, protectionFactors: { ...MAGNANTIAS_CONJURADOR_PF }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'velocidadIncantacion', value: 10 },
      { type: 'inteligencia', value: 15 },
    ],
  },
  {
    id: 'champion-caballero',
    familia: 'champion',
    rareza: 'Artesano',
    nombre: 'Set Champion de Caballero',
    clase: 'Guerrero',
    subclase: 'Caballero',
    pieces: {
      pechera: { slot: 'pechera', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      casco: { slot: 'casco', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'mana', value: 150 }], upgrades: [] },
      perneras: { slot: 'perneras', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'velocidadMovimiento', value: 5 }], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'critChance', value: 15 }], upgrades: [] },
      escudo: { slot: 'escudo', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'bloqueo', value: 15 }, { type: 'constitucion', value: 5 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'constitucion', value: 10 },
      { type: 'velocidadMovimientoBZ', value: 10 },
    ],
  },
  {
    id: 'champion-barbaro',
    familia: 'champion',
    rareza: 'Artesano',
    nombre: 'Set Champion de Bárbaro',
    clase: 'Guerrero',
    subclase: 'Bárbaro',
    pieces: {
      pechera: { slot: 'pechera', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      casco: { slot: 'casco', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'mana', value: 150 }], upgrades: [] },
      perneras: { slot: 'perneras', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'velocidadAtaque', value: 10 }], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'fuerza', value: 5 }], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'critChance', value: 15 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'fuerza', value: 10 },
      { type: 'velocidadMovimientoBZ', value: 10 },
    ],
  },
  {
    id: 'champion-conjurador',
    familia: 'champion',
    rareza: 'Artesano',
    nombre: 'Set Champion de Conjurador',
    clase: 'Mago',
    subclase: 'Conjurador',
    pieces: {
      tunica: { slot: 'tunica', pba: 250, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 7 }], upgrades: [] },
      casco: { slot: 'casco', pba: 250, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 250, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'velocidadIncantacion', value: 10 }], upgrades: [] },
      brazalete: { slot: 'brazalete', pba: 250, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'mana', value: 150 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'inteligencia', value: 10 },
      { type: 'velocidadMovimientoBZ', value: 10 },
    ],
  },
  {
    id: 'champion-brujo',
    familia: 'champion',
    rareza: 'Artesano',
    nombre: 'Set Champion de Brujo',
    clase: 'Mago',
    subclase: 'Brujo',
    pieces: {
      tunica: { slot: 'tunica', pba: 250, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 10 }], upgrades: [] },
      casco: { slot: 'casco', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 250, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'velocidadIncantacion', value: 7 }], upgrades: [] },
      brazalete: { slot: 'brazalete', pba: 250, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'mana', value: 150 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'inteligencia', value: 10 },
      { type: 'velocidadMovimientoBZ', value: 10 },
    ],
  },
  {
    id: 'champion-cazador',
    familia: 'champion',
    rareza: 'Artesano',
    nombre: 'Set Champion de Cazador',
    clase: 'Arquero',
    subclase: 'Cazador',
    pieces: {
      pechera: { slot: 'pechera', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      casco: { slot: 'casco', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'mana', value: 150 }], upgrades: [] },
      perneras: { slot: 'perneras', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'velocidadIncantacion', value: 5 }], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'velocidadAtaque', value: 7 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'destreza', value: 10 },
      { type: 'velocidadMovimientoBZ', value: 10 },
    ],
  },
  {
    id: 'champion-tirador',
    familia: 'champion',
    rareza: 'Artesano',
    nombre: 'Set Champion de Tirador',
    clase: 'Arquero',
    subclase: 'Tirador',
    pieces: {
      pechera: { slot: 'pechera', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      casco: { slot: 'casco', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'mana', value: 200 }], upgrades: [] },
      perneras: { slot: 'perneras', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'destreza', value: 10 }], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 250, bcmt: 9, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'critChance', value: 15 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'destreza', value: 10 },
      { type: 'velocidadMovimientoBZ', value: 10 },
    ],
  },
  {
    id: 'dragon-guerrero',
    familia: 'dragon',
    rareza: 'Épica',
    nombre: 'Set Dragon de Guerrero (Alasthor/Tenax/Vesper)',
    clase: 'Guerrero',
    pieces: {
      pechera: {
        slot: 'pechera',
        pba: 220, bcmt: 9,
        protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      casco: {
        slot: 'casco',
        pba: 220, bcmt: 9,
        protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      perneras: {
        slot: 'perneras',
        pba: 220, bcmt: 9,
        protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      hombreras: {
        slot: 'hombreras',
        pba: 220, bcmt: 9,
        protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
      guanteletes: {
        slot: 'guanteletes',
        pba: 220, bcmt: 9,
        protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' },
        bonusProteccionPct: {},
        bonuses: [],
        upgrades: [],
      },
    },
    bonusConjunto: [],
    bonusConjuntoPorSubclase: {
      Caballero: [
        { type: 'vida', value: 150 },
        { type: 'resistirFisico', value: 15 },
        { type: 'constitucion', value: 7 },
      ],
      Bárbaro: [
        { type: 'vida', value: 150 },
        { type: 'critChance', value: 20 },
        { type: 'fuerza', value: 7 },
      ],
    },
  },
  {
    id: 'dragon-arquero',
    familia: 'dragon',
    rareza: 'Épica',
    nombre: 'Set Dragon de Arquero (Alasthor/Tenax/Vesper)',
    clase: 'Arquero',
    pieces: {
      pechera: { slot: 'pechera', pba: 220, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      casco: { slot: 'casco', pba: 220, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      perneras: { slot: 'perneras', pba: 220, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 220, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 220, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
    },
    bonusConjunto: [],
    bonusConjuntoPorSubclase: {
      Cazador: [
        { type: 'mana', value: 200 },
        { type: 'velocidadAtaque', value: 10 },
        { type: 'velocidadMovimiento', value: 5 },
      ],
      Tirador: [
        { type: 'mana', value: 150 },
        { type: 'concentracion', value: 10 },
        { type: 'destreza', value: 7 },
      ],
    },
  },
  {
    id: 'dragon-mago',
    familia: 'dragon',
    rareza: 'Épica',
    nombre: 'Set Dragon de Mago (Alasthor/Tenax/Vesper)',
    clase: 'Mago',
    pieces: {
      tunica: { slot: 'tunica', pba: 220, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      casco: { slot: 'casco', pba: 220, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 220, bcmt: 7, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [], upgrades: [] },
    },
    bonusConjunto: [],
    bonusConjuntoPorSubclase: {
      Conjurador: [
        { type: 'mana', value: 300 },
        { type: 'velocidadIncantacion', value: 15 },
        { type: 'bonusCuracion', value: 10 },
      ],
      Brujo: [
        { type: 'mana', value: 300 },
        { type: 'velocidadIncantacion', value: 15 },
        { type: 'inteligencia', value: 7 },
      ],
    },
  },
  // Set de Mercenario (capturas del juego, 2026-12-11): va por clase, lo usan las dos subclases.
  // Guerrero y Arquero de Acero fino, Mago de Tejido etéreo, todos Maestre. Las protecciones cambian por pieza.
  {
    id: 'mercenario-guerrero',
    familia: 'mercenario',
    rareza: 'Artesano',
    nombre: 'Set de Mercenario de Guerrero',
    clase: 'Guerrero',
    pieces: {
      casco: { slot: 'casco', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Mala', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'armaduraPct', value: 3 }], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Mala', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'resistirPunzante', value: 3 }], upgrades: [] },
      pechera: { slot: 'pechera', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Buena', fuego: 'Mala', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Mala', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'fuerza', value: 3 }], upgrades: [] },
      perneras: { slot: 'perneras', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Mala', hielo: 'Normal', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'bonusCuracion', value: 2 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'regeneracionSalud', value: 20 },
    ],
  },
  {
    id: 'mercenario-arquero',
    familia: 'mercenario',
    rareza: 'Artesano',
    nombre: 'Set de Mercenario de Arquero',
    clase: 'Arquero',
    pieces: {
      casco: { slot: 'casco', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Mala' }, bonusProteccionPct: {}, bonuses: [{ type: 'armaduraPct', value: 3 }], upgrades: [] },
      hombreras: { slot: 'hombreras', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Mala' }, bonusProteccionPct: {}, bonuses: [{ type: 'resistirCortante', value: 3 }], upgrades: [] },
      pechera: { slot: 'pechera', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Mala' }, bonusProteccionPct: {}, bonuses: [{ type: 'constitucion', value: 5 }], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Mala' }, bonusProteccionPct: {}, bonuses: [{ type: 'destreza', value: 3 }], upgrades: [] },
      perneras: { slot: 'perneras', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Normal', electrico: 'Mala' }, bonusProteccionPct: {}, bonuses: [{ type: 'bonusCuracion', value: 2 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'regeneracionSalud', value: 20 },
    ],
  },
  {
    id: 'mercenario-mago',
    familia: 'mercenario',
    rareza: 'Artesano',
    nombre: 'Set de Mercenario de Mago',
    clase: 'Mago',
    pieces: {
      tunica: { slot: 'tunica', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Mala', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'inteligencia', value: 5 }], upgrades: [] },
      casco: { slot: 'casco', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Mala', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'armaduraPct', value: 3 }], upgrades: [] },
      guanteletes: { slot: 'guanteletes', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Mala', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'concentracion', value: 3 }], upgrades: [] },
      brazalete: { slot: 'brazalete', pba: 240, bcmt: 8, protectionFactors: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Normal', hielo: 'Mala', electrico: 'Normal' }, bonusProteccionPct: {}, bonuses: [{ type: 'velocidadIncantacion', value: 5 }], upgrades: [] },
    },
    bonusConjunto: [
      { type: 'regeneracionSalud', value: 20 },
    ],
  },
  // Thorkul (a confirmar): ver THORKUL_PF arriba.
  {
    id: 'thorkul-barbaro',
    familia: 'thorkul',
    rareza: 'Épica',
    nombre: 'Set Thorkul de Bárbaro (a confirmar)',
    clase: 'Guerrero',
    subclase: 'Bárbaro',
    pieces: thorkulFisico('fuerza'),
    bonusConjunto: [{ type: 'fuerza', value: 8 }, THORKUL_RESIST_FRIO],
  },
  {
    id: 'thorkul-caballero',
    familia: 'thorkul',
    rareza: 'Épica',
    nombre: 'Set Thorkul de Caballero (a confirmar)',
    clase: 'Guerrero',
    subclase: 'Caballero',
    pieces: {
      ...thorkulFisico('constitucion'),
      escudo: thorkulPiece('escudo', 9, [{ type: 'bloqueo', value: 15 }]),
    },
    bonusConjunto: [{ type: 'armaduraPct', value: 8 }, THORKUL_RESIST_FRIO],
  },
  {
    id: 'thorkul-cazador',
    familia: 'thorkul',
    rareza: 'Épica',
    nombre: 'Set Thorkul de Cazador (a confirmar)',
    clase: 'Arquero',
    subclase: 'Cazador',
    pieces: thorkulFisico('destreza'),
    bonusConjunto: [{ type: 'velocidadAtaque', value: 10 }, THORKUL_RESIST_FRIO],
  },
  {
    id: 'thorkul-tirador',
    familia: 'thorkul',
    rareza: 'Épica',
    nombre: 'Set Thorkul de Tirador (a confirmar)',
    clase: 'Arquero',
    subclase: 'Tirador',
    pieces: thorkulFisico('destreza'),
    bonusConjunto: [{ type: 'destreza', value: 8 }, THORKUL_RESIST_FRIO],
  },
  {
    id: 'thorkul-conjurador',
    familia: 'thorkul',
    rareza: 'Épica',
    nombre: 'Set Thorkul de Conjurador (a confirmar)',
    clase: 'Mago',
    subclase: 'Conjurador',
    pieces: thorkulMago(),
    bonusConjunto: [{ type: 'inteligencia', value: 8 }, THORKUL_RESIST_FRIO],
  },
  {
    id: 'thorkul-brujo',
    familia: 'thorkul',
    rareza: 'Épica',
    nombre: 'Set Thorkul de Brujo (a confirmar)',
    clase: 'Mago',
    subclase: 'Brujo',
    pieces: thorkulMago(),
    bonusConjunto: [{ type: 'duracionPoder', value: 10 }, THORKUL_RESIST_FRIO],
  },
];
