// Recetas de materiales de crafting (categoría "Materiales" del Craftmaster), en el orden del juego.
// Fuente: capturas del cliente en español (Regnum/Crafting/Materiales y mejoras), 2026-12-11.
// `level` es el número entre paréntesis de la lista de recetas.

import type { Price } from './upgrades';
import { UPGRADE_LINES } from './upgrades';

export type MaterialRecipe = {
  name: string;
  level: number;
  craftingLevel: number;
  success: number;
  /** Segundos */
  seconds: number;
  exp: string;
  inputs: { name: string; qty: number }[];
  cost: Price;
};

const m = (name: string, level: number, craftingLevel: number, success: number, seconds: number, exp: string,
  inputs: [string, number][], cost: Price): MaterialRecipe =>
  ({ name, level, craftingLevel, success, seconds, exp, inputs: inputs.map(([n, q]) => ({ name: n, qty: q })), cost });

export const MATERIAL_RECIPES: MaterialRecipe[] = [
  m('Jabón de savia de árbol', 1, 8, 90, 240, '20 (40-20)', [['Savia de árbol', 15]], { wmc: 100 }),
  m('Lingote de bronce', 10, 1, 100, 3, '0 (1-1)', [['Mineral de cobre y casiterita', 5]], { gold: 200 }),
  m('Palo de hueso', 10, 1, 100, 3, '0 (1-1)', [['Bolsa de huesos', 5]], { gold: 200 }),
  m('Lingote de cobre', 16, 2, 100, 6, '0 (8-8)', [['Mineral de cobre', 10]], { gold: 1000 }),
  m('Palo de hueso duro', 16, 3, 100, 12, '0 (12-12)', [['Mineral de carbón', 2], ['Bolsa de huesos', 10]], { gold: 1500 }),
  m('Lingote de plata', 22, 3, 100, 12, '0 (12-12)', [['Mineral de plata', 10]], { gold: 1500 }),
  m('Tablón de madera blanda', 22, 2, 100, 6, '0 (8-8)', [['Tronco de pino', 10]], { gold: 1000 }),
  m('Lingote de hierro', 28, 4, 100, 48, '0 (16-16)', [['Mineral de hierro', 10]], { gold: 2000 }),
  m('Tablón de madera fina', 28, 4, 100, 48, '0 (16-16)', [['Tronco de nogal', 10]], { gold: 2000 }),
  m('Lingote de acero', 34, 6, 95, 120, '0 (20-20)', [['Mineral de carbón', 10], ['Mineral de hierro', 10]], { gold: 5000 }),
  m('Tela fina de algodón', 34, 6, 95, 120, '0 (20-20)', [['Líber de lino', 10], ['Cápsulas de algodón', 10]], { gold: 5000 }),
  m('Tablón de madera endurecida', 34, 6, 95, 120, '0 (20-20)', [['Mineral de carbón', 10], ['Tronco de nogal', 10]], { gold: 5000 }),
  m('Encantamiento menor', 34, 6, 95, 240, '0 (30-30)', [['Esencia de enemigo', 10]], { gold: 15000 }),
  m('Encantamiento', 40, 8, 90, 480, '27 (55-28)', [['Huesos de enemigo', 5], ['Esencia de enemigo', 25]], { wmc: 250 }),
  m('Lingote de acero fino', 40, 8, 90, 240, '20 (40-20)', [['Mineral de hierro', 10], ['Carbón', 2], ['Encantamiento menor', 1]], { wmc: 100 }),
  m('Carbón', 40, 8, 90, 240, '20 (40-20)', [['Tronco de nogal', 5], ['Mineral de carbón', 10]], { wmc: 100 }),
  m('Tela de tejido etéreo', 40, 8, 90, 240, '20 (40-20)', [['Cápsulas de algodón', 10], ['Jabón de savia de árbol', 2], ['Encantamiento menor', 1]], { wmc: 100 }),
  m('Tablón de madera endurecida fina', 40, 8, 90, 240, '20 (40-20)', [['Tronco de nogal', 10], ['Carbón', 2], ['Encantamiento menor', 1]], { wmc: 100 }),
  m('Encantamiento mayor', 45, 9, 80, 6 * 3600 + 56 * 60 + 40, '250', [['Esencia de enemigo', 75], ['Huesos de enemigo', 25], ['Aliento de alma antigua', 1]], { wmc: 10000 }),
  m('Tablón de madera reforzada', 45, 9, 80, 480, '70', [['Resina', 1], ['Tronco de nogal', 9], ['Carbón', 2], ['Encantamiento', 1]], { wmc: 600 }),
  m('Lingote de titanio', 45, 9, 80, 480, '70', [['Mineral de titanio', 10]], { wmc: 600 }),
  m('Tela de seda real', 45, 9, 80, 480, '70', [['Capullo de seda', 10], ['Jabón de savia de árbol', 2], ['Encantamiento', 1]], { wmc: 600 }),
  m('Lingote de aleación de acero', 45, 9, 80, 480, '70', [['Lingote de titanio', 1], ['Mineral de hierro', 9], ['Carbón', 2], ['Encantamiento', 1]], { wmc: 600 }),
  m('Resina', 45, 9, 80, 480, '70', [['Savia de árbol', 10]], { wmc: 600 }),
  m('Xymerald', 50, 9, 50, 3600, '100', [['Encantamiento', 2], ['Mineral de xymerald', 10]], { gold: 500000 }),
];

/** Recetas por para qué sirven, para el menú de /crafteo/materiales. Una receta nueva cae en "Otros" si no entra en ninguno. */
export const MATERIAL_GROUPS = [
  { id: 'metales', label: 'Metales', icon: 'Lingote de acero', match: /^(Lingote|Xymerald)/ },
  { id: 'maderas', label: 'Maderas y huesos', icon: 'Tablón de madera fina', match: /^(Tablón|Palo)/ },
  { id: 'telas', label: 'Telas', icon: 'Tela de seda real', match: /^Tela/ },
  { id: 'encantamientos', label: 'Encantamientos', icon: 'Encantamiento', match: /^Encantamiento/ },
  { id: 'otros', label: 'Otros', icon: 'Resina', match: null },
].map(({ match, ...g }, _, all) => ({
  ...g,
  recipes: MATERIAL_RECIPES.filter((r) => (match ? match.test(r.name) : !all.some((o) => o.match?.test(r.name)))),
}));

/** Nombre normalizado para comparar (sin tildes ni mayúsculas) */
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export type Usage = { kind: 'material' | 'mejora'; name: string; qty: number };

/** Dónde se usa cada ítem: recetas de materiales y mejoras que lo piden */
export function usagesOf(item: string): Usage[] {
  const key = norm(item);
  const out: Usage[] = [];
  for (const r of MATERIAL_RECIPES) {
    const inp = r.inputs.find((i) => norm(i.name) === key);
    if (inp) out.push({ kind: 'material', name: r.name, qty: inp.qty });
  }
  for (const line of UPGRADE_LINES) for (const st of line.steps) {
    const inp = st.items?.find((i) => norm(i.name) === key);
    if (inp) out.push({ kind: 'mejora', name: `${st.from} → ${st.to}`, qty: inp.qty });
  }
  return out;
}

export const isCraftable = (item: string) => MATERIAL_RECIPES.some((r) => norm(r.name) === norm(item));
