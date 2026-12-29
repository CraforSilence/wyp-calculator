// Artefacto de Transmutación: cambia un modificador de un ítem por otro de igual tipo.
// Fuente: tooltip del juego (captura) y reglas pasadas por el usuario, 2026-12-29.

export const TRANSMUTATION_ITEM = { name: 'Artefacto de Transmutación', requiredLevel: 40 };

export type TransmutationGroup = {
  label: string;
  /** Modificadores que se cambian entre sí */
  mods: string[];
  /** Ningún ejemplo confirma este grupo: se deduce de la regla "de igual tipo" */
  unconfirmed?: boolean;
};

export const TRANSMUTATION_GROUPS: TransmutationGroup[] = [
  { label: 'Atributos', mods: ['Constitución', 'Concentración', 'Fuerza', 'Inteligencia', 'Destreza'] },
  { label: 'Daño físico', mods: ['Daño cortante', 'Daño punzante', 'Daño aplastante'] },
  { label: 'Daño mágico', mods: ['Daño fuego', 'Daño hielo', 'Daño eléctrico'] },
  { label: 'Resistencia mágica', mods: ['Resistencia a fuego', 'Resistencia a hielo', 'Resistencia a eléctrico'] },
  { label: 'Resistencia física', mods: ['Resistencia a cortante', 'Resistencia a punzante', 'Resistencia a aplastante'], unconfirmed: true },
];

/** Pares que parecen del mismo tipo, pero el artefacto no los cambia */
export const TRANSMUTATION_BLOCKED: [string, string][] = [
  ['Velocidad de invocación', 'Velocidad de ataque'],
  ['Salud', 'Maná'],
];
