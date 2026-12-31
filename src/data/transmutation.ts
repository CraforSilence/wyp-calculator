// Artefacto de Transmutación: cambia un modificador de un ítem por otro de igual tipo.
// Fuente: tooltip del juego y reglas confirmadas por el usuario, 2026-12-29.

export const TRANSMUTATION_ITEM = { name: 'Artefacto de Transmutación', requiredLevel: 40 };

/** Dentro de cada grupo, cualquier modificador se cambia por cualquier otro */
export const TRANSMUTATION_GROUPS: { label: string; mods: string[] }[] = [
  { label: 'Atributos', mods: ['Constitución', 'Concentración', 'Fuerza', 'Inteligencia', 'Destreza'] },
  { label: 'Daño físico', mods: ['Daño cortante', 'Daño punzante', 'Daño aplastante'] },
  { label: 'Daño mágico', mods: ['Daño fuego', 'Daño hielo', 'Daño eléctrico'] },
  { label: 'Resistencia física', mods: ['Resistencia a cortante', 'Resistencia a punzante', 'Resistencia a aplastante'] },
  { label: 'Resistencia mágica', mods: ['Resistencia a fuego', 'Resistencia a hielo', 'Resistencia a eléctrico'] },
];

/** Cambios que el artefacto no permite, en ningún sentido */
export const TRANSMUTATION_BLOCKED: [string, string][] = [
  ['Daño físico', 'Daño mágico'],
  ['Resistencia física', 'Resistencia mágica'],
  ['Velocidad de invocación', 'Velocidad de ataque'],
  ['Salud', 'Maná'],
];

/** Modificadores que no se cambian por ningún otro */
export const TRANSMUTATION_FIXED = ['Chance de crítico', 'Bonus de armadura', 'Resistencias de las mejoras de armadura'];
