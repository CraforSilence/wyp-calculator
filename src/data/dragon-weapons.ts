// Armas de dragón: se craftean con el botín de Alasthor, Tenax y Vesper.
// Fuente: capturas del juego en inglés (Regnum/Crafting/dragon weapons), 2026-12-11. Los nombres en
// español son traducción nuestra salvo "Encantamiento mayor" (notas de parche).
//
// Las cuatro armas de cada dragón usan la misma receta: 3 Encantamientos mayores, 10 gemas del
// dragón, 1 corazón, 8 lingotes de aleación (el arco, 8 tablones de madera reforzada) y 50 escamas.
// Costo 50.000 Monedas Warmaster. Las capturas no muestran tiempo, nivel ni probabilidad.

import type { Boss, BossWeapon, RecipeItem } from './boss-weapons';

const ICON = '/icons/armas/';

type Dragon = { id: string; name: string; realm: Boss['realm']; gem: string; color: string };

const DRAGONS: Dragon[] = [
  { id: 'alasthor', name: 'Alasthor', realm: 'azul', gem: 'Diamante de Alasthor', color: 'azul' },
  { id: 'tenax', name: 'Tenax', realm: 'rojo', gem: 'Rubí de Tenax', color: 'rojo' },
  { id: 'vesper', name: 'Vesper', realm: 'verde', gem: 'Esmeralda de Vesper', color: 'verde' },
];

const recipe = (d: Dragon, bow: boolean): RecipeItem[] => [
  { name: 'Encantamiento mayor', qty: 3, loot: false },
  { name: d.gem, qty: 10, loot: true },
  { name: `Corazón de dragón ${d.color}`, qty: 1, loot: true },
  bow ? { name: 'Tablón de madera reforzada', qty: 8, loot: false } : { name: 'Lingote de aleación de acero', qty: 8, loot: false },
  { name: `Escamas de dragón ${d.color}`, qty: 50, loot: true },
];

const common = { rarity: 'Épica', quality: 'Maestre', durability: 236, reqLevel: 60, sockets: 1, craft: { cost: 50000 } };

const weapons = (d: Dragon): BossWeapon[] => [
  {
    ...common, name: `Espada de ${d.name}`, category: 'Espada', icon: `${ICON}espada.svg`, material: 'Aleación de acero', bcmt: 49,
    damage: [['cortante', 168, 184]], speed: 'Rápida', range: 0, weight: 8, itemLevel: 65, requires: 'Caballero',
    bonuses: [['Salud', '+120'], ['Chance de crítico', '+42%']], recipe: recipe(d, false),
  },
  {
    ...common, name: `Espada a dos manos de ${d.name}`, category: 'Espada', icon: `${ICON}espada.svg`, material: 'Aleación de acero', bcmt: 49,
    damage: [['cortante', 315, 345]], speed: 'Media', range: 0, weight: 15, itemLevel: 64, requires: 'Bárbaro',
    bonuses: [['Salud', '+120'], ['Chance de crítico', '+42%']], recipe: recipe(d, false),
  },
  {
    ...common, name: `Báculo de ${d.name}`, category: 'Báculo', icon: `${ICON}baculo.svg`, material: 'Aleación de acero', bcmt: 25,
    damage: [['hielo', 48, 57]], speed: 'Rápida', range: 25, weight: 6, itemLevel: 66, requires: 'Mago',
    bonuses: [['Salud', '+120'], ['Chance de crítico', '+22%']], recipe: recipe(d, false),
  },
  {
    ...common, name: `Arco largo de ${d.name}`, category: 'Arco Largo', icon: `${ICON}arco-largo.svg`, material: 'Madera reforzada', bcmt: 40,
    damage: [['punzante', 121, 136]], speed: 'Lenta', range: 30, weight: 6, itemLevel: 66, requires: 'Arquero',
    bonuses: [['Salud', '+120'], ['Chance de crítico', '+34%']], recipe: recipe(d, true),
  },
];

export const DRAGON_BOSSES: Boss[] = DRAGONS.map((d) => ({ id: d.id, name: d.name, realm: d.realm, weapons: weapons(d) }));
