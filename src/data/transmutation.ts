// Artefacto de Transmutación: cambia un modificador de un ítem por otro de igual tipo.
// Reglas confirmadas por el usuario, 2026-12-29. El tooltip del juego pone de ejemplo
// "Resistencia a Fuego por Resistencia a Hielo", pero el usuario confirma que las resistencias no se cambian.

export const TRANSMUTATION_ITEM = { name: 'Artefacto de Transmutación', requiredLevel: 40 };

/** Dentro de cada grupo, cualquier modificador se cambia por cualquier otro */
export const TRANSMUTATION_GROUPS: { label: string; mods: string[] }[] = [
  { label: 'Atributos', mods: ['Constitución', 'Concentración', 'Fuerza', 'Inteligencia', 'Destreza'] },
  { label: 'Daño físico', mods: ['Daño cortante', 'Daño punzante', 'Daño aplastante'] },
  { label: 'Daño mágico', mods: ['Daño fuego', 'Daño hielo', 'Daño eléctrico'] },
];

/** Cambios que el artefacto no permite, en ningún sentido */
export const TRANSMUTATION_BLOCKED: [string, string][] = [
  ['Daño físico', 'Daño mágico'],
  ['Velocidad de invocación', 'Velocidad de ataque'],
  ['Salud', 'Maná'],
];
