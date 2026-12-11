// Desglose de una mejora calculado con las recetas reales de materiales: se expande cada ítem que
// se craftea hasta llegar a los materiales crudos. Cada receta da 1 unidad.

import { MATERIAL_RECIPES, norm, type MaterialRecipe } from './materials';
import type { CraftStage, Price, UpgradeBreakdown, UpgradeStep } from './upgrades';

const RECIPE = new Map(MATERIAL_RECIPES.map((r) => [norm(r.name), r]));
const recipeOf = (name: string): MaterialRecipe | undefined => RECIPE.get(norm(name));

// Profundidad: 0 si sus ingredientes son todos crudos; si no, 1 + la mayor de sus ingredientes
const depthCache = new Map<string, number>();
function depth(name: string, path = new Set<string>()): number {
  const k = norm(name);
  if (depthCache.has(k)) return depthCache.get(k)!;
  if (path.has(k)) throw new Error(`Receta circular en materials.ts: ${name}`);
  const r = recipeOf(name);
  path.add(k);
  const d = !r ? -1 : Math.max(0, ...r.inputs.map((i) => depth(i.name, path) + 1));
  path.delete(k);
  depthCache.set(k, d);
  return d;
}

const add = (a: Price, b: Price, times = 1): Price => ({
  gold: (a.gold ?? 0) + (b.gold ?? 0) * times,
  wmc: (a.wmc ?? 0) + (b.wmc ?? 0) * times,
});

/** Desglose desde cero de una mejora, o undefined si no pide nada que se craftee */
export function computeBreakdown(step: UpgradeStep): Omit<UpgradeBreakdown, 'booster' | 'set'> | undefined {
  if (!step.items) return undefined;
  const crafted = new Map<string, { name: string; qty: number }>(); // ítems a craftear
  const raw = new Map<string, { name: string; qty: number }>();
  const need = (name: string, qty: number, path: string[] = []) => {
    const r = recipeOf(name);
    if (path.includes(norm(name))) throw new Error(`Receta circular en materials.ts: ${[...path, norm(name)].join(' → ')}`);
    if (!r) {
      const k = norm(name);
      raw.set(k, { name, qty: (raw.get(k)?.qty ?? 0) + qty });
      return;
    }
    const k = norm(r.name);
    crafted.set(k, { name: r.name, qty: (crafted.get(k)?.qty ?? 0) + qty });
    for (const i of r.inputs) need(i.name, i.qty * qty, [...path, k]);
  };
  for (const it of step.items) need(it.name, it.qty);
  if (crafted.size === 0) return undefined;

  const stages: CraftStage[] = [...crafted.values()]
    .sort((a, b) => depth(a.name) - depth(b.name))
    .map(({ name, qty }) => {
      const r = recipeOf(name)!;
      return {
        output: r.name, qty,
        inputs: r.inputs.map((i) => ({ name: i.name, qty: i.qty * qty })),
        unitCost: r.cost, success: r.success,
      };
    });
  let total: Price = { ...step.cost };
  for (const s of stages) total = add(total, s.unitCost, s.qty);
  return { raw: [...raw.values()], stages, total };
}
