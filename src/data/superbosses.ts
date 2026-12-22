// Los tres superjefes de la zona de guerra: nombre, reino y botín. Fuente única para sus armas
// (boss-weapons.ts), sus sets de armadura (default-armor.ts) y el crafteo de esos sets (boss-armor-sets.ts).

/** Reino de un jefe: pinta sus tarjetas (Ignis rojo, Syrtis verde, Alsius azul). */
export type Realm = 'rojo' | 'verde' | 'azul';

/** Materiales propios del jefe, por rol en las recetas. */
export type BossLoot = { esencia: string; raro: string; x25: string; x60: string; x180: string };

export type SuperbossId = 'thorkul' | 'daen' | 'evendim';

export type Superboss = { id: SuperbossId; name: string; realm: Realm; loot: BossLoot };

// Los nombres del botín van como los escribe el juego (sin guion en Daen Rha): de ellos dependen
// los íconos (item-icons.ts) y las traducciones.
export const SUPERBOSSES: Record<SuperbossId, Superboss> = {
  thorkul: {
    id: 'thorkul', name: 'Thorkul', realm: 'azul',
    loot: {
      esencia: 'Esencia pútrida de Thorkul',
      raro: 'Músculo de corazón de Thorkul',
      x25: 'Colmillo afilado de Thorkul',
      x60: 'Punta de púa de Thorkul',
      x180: 'Piel gruesa de Thorkul',
    },
  },
  daen: {
    id: 'daen', name: 'Daen-Rha', realm: 'rojo',
    loot: {
      esencia: 'Esencia hirviente de Daen Rha',
      raro: 'Runa de invocación de Daen Rha',
      x25: 'Faja ritualística de Daen Rha',
      x60: 'Antiguos tejidos de Daen Rha',
      x180: 'Fragmento de escudo de Daen Rha',
    },
  },
  evendim: {
    id: 'evendim', name: 'Evendim', realm: 'verde',
    loot: {
      esencia: 'Esencia mágica de Evendim',
      raro: 'Gema antigua de Evendim',
      x25: 'Hueso espectral de Evendim',
      x60: 'Harapos inscritos de Evendim',
      x180: 'Fragmento de armadura de Evendim',
    },
  },
};
