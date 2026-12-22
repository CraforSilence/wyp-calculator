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

// Sets de los superjefes Thorkul, Daen-Rha y Evendim (capturas del juego, versión definitiva 2026-12-22).
// Los tres traen las mismas piezas y bonus; solo cambian las protecciones (cada uno Excelente en el elemento
// de su jefe) y el sombrero de Daen-Rha, que tiene 235 de armadura en vez de 240.
// - Guerrero: Acero fino 240 (+9): atributo, velocidad de ataque y daño melee recibido -2%.
// - Arquero: Acero fino 240 (+9): atributo, velocidad de invocación (sí, de invocación) y daño melee recibido -2%.
// - Mago: Tela fina 240 (+7): inteligencia, velocidad de invocación y daño melee recibido (-4% la túnica, -2% el resto).
// - Escudo (Caballero): 240 (+9), Bloqueo +15.
// El atributo de subclase y el bonus de conjunto van por subclase, por eso hay un set por subclase.
type BossSetId = 'thorkul' | 'daen' | 'evendim';
type AtributoSubclase = 'fuerza' | 'constitucion' | 'destreza' | 'inteligencia';
type ProtectionFactors = ArmorPiece['protectionFactors'];

const BOSS_SETS: Record<BossSetId, { nombre: string; pf: ProtectionFactors; resist: ArmorBonus; pbaMago?: Partial<Record<ArmorSlot, number>> }> = {
  thorkul: {
    nombre: 'Thorkul',
    pf: { cortante: 'Normal', punzante: 'Normal', aplastante: 'Buena', fuego: 'Muy Mala', hielo: 'Excelente', electrico: 'Mala' },
    resist: { type: 'resistirHielo', value: -5 },
  },
  daen: {
    nombre: 'Daen-Rha',
    pf: { cortante: 'Buena', punzante: 'Normal', aplastante: 'Normal', fuego: 'Excelente', hielo: 'Muy Mala', electrico: 'Mala' },
    // A confirmar: se supone el mismo -5% de Thorkul pero en el elemento del jefe
    resist: { type: 'resistirFuego', value: -5 },
    // Solo el sombrero de mago: el yelmo de guerrero y arquero tiene 240
    pbaMago: { casco: 235 },
  },
  evendim: {
    nombre: 'Evendim',
    pf: { cortante: 'Normal', punzante: 'Buena', aplastante: 'Normal', fuego: 'Muy Mala', hielo: 'Mala', electrico: 'Excelente' },
    // A confirmar: ídem Daen-Rha
    resist: { type: 'resistirElectricidad', value: -5 },
  },
};

function bossPiece(boss: BossSetId, slot: ArmorSlot, bcmt: number, bonuses: ArmorBonus[], pba = 240): ArmorPiece {
  return { slot, pba, bcmt, protectionFactors: { ...BOSS_SETS[boss].pf }, bonusProteccionPct: {}, bonuses, upgrades: [] };
}

/** Guerrero (velocidad de ataque) o arquero (velocidad de invocación): 3 en pechera y casco, 2 el resto; melee -2% en todas. */
function bossFisico(boss: BossSetId, attr: AtributoSubclase, velocidad: 'velocidadAtaque' | 'velocidadIncantacion'): Partial<Record<ArmorSlot, ArmorPiece>> {
  const p = (slot: ArmorSlot, v: number) => bossPiece(boss, slot, 9, [
    { type: attr, value: v }, { type: velocidad, value: v }, { type: 'reduccionMelee', value: 2 },
  ]);
  return { pechera: p('pechera', 3), hombreras: p('hombreras', 2), guanteletes: p('guanteletes', 2), perneras: p('perneras', 2), casco: p('casco', 3) };
}

/** Mago: túnica 5 (melee -4%), sombrero 3, guantes y brazalete 2 (melee -2%). */
function bossMago(boss: BossSetId): Partial<Record<ArmorSlot, ArmorPiece>> {
  const p = (slot: ArmorSlot, v: number, melee: number) => bossPiece(boss, slot, 7, [
    { type: 'inteligencia', value: v }, { type: 'velocidadIncantacion', value: v }, { type: 'reduccionMelee', value: melee },
  ], BOSS_SETS[boss].pbaMago?.[slot]);
  return { tunica: p('tunica', 5, 4), casco: p('casco', 3, 2), guanteletes: p('guanteletes', 2, 2), brazalete: p('brazalete', 2, 2) };
}

/**
 * Los 6 sets de un jefe. Bonus de conjunto: los de la versión de prueba de Thorkul, con los cambios ya
 * validados (2026-12-22): Conjurador Duración de poderes +12%, Cazador Vel. movimiento +7%, Brujo Vida +425,
 * Tirador Vel. ataque +7%.
 */
function bossSets(boss: BossSetId): DefaultArmorSet[] {
  const { nombre, resist } = BOSS_SETS[boss];
  const base = { familia: boss, rareza: 'Épica' as const };
  return [
    { ...base, id: `${boss}-barbaro`, nombre: `Set ${nombre} de Bárbaro`, clase: 'Guerrero', subclase: 'Bárbaro',
      pieces: bossFisico(boss, 'fuerza', 'velocidadAtaque'),
      bonusConjunto: [{ type: 'fuerza', value: 8 }, resist] },
    { ...base, id: `${boss}-caballero`, nombre: `Set ${nombre} de Caballero`, clase: 'Guerrero', subclase: 'Caballero',
      pieces: { ...bossFisico(boss, 'constitucion', 'velocidadAtaque'), escudo: bossPiece(boss, 'escudo', 9, [{ type: 'bloqueo', value: 15 }]) },
      bonusConjunto: [{ type: 'armaduraPct', value: 8 }, resist] },
    { ...base, id: `${boss}-cazador`, nombre: `Set ${nombre} de Cazador`, clase: 'Arquero', subclase: 'Cazador',
      pieces: bossFisico(boss, 'destreza', 'velocidadIncantacion'),
      bonusConjunto: [{ type: 'velocidadMovimiento', value: 7 }, resist] },
    { ...base, id: `${boss}-tirador`, nombre: `Set ${nombre} de Tirador`, clase: 'Arquero', subclase: 'Tirador',
      pieces: bossFisico(boss, 'destreza', 'velocidadIncantacion'),
      bonusConjunto: [{ type: 'velocidadAtaque', value: 7 }, resist] },
    { ...base, id: `${boss}-conjurador`, nombre: `Set ${nombre} de Conjurador`, clase: 'Mago', subclase: 'Conjurador',
      pieces: bossMago(boss),
      bonusConjunto: [{ type: 'duracionPoder', value: 12 }, resist] },
    { ...base, id: `${boss}-brujo`, nombre: `Set ${nombre} de Brujo`, clase: 'Mago', subclase: 'Brujo',
      pieces: bossMago(boss),
      bonusConjunto: [{ type: 'vida', value: 425 }, resist] },
  ];
}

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
  // Superjefes: ver BOSS_SETS arriba.
  ...bossSets('thorkul'),
  ...bossSets('daen'),
  ...bossSets('evendim'),
];
