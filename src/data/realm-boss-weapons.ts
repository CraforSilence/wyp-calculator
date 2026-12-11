// Armas de los jefes de reino (Ades, Graj y Sambro nivel 45; Aysor, Krontaron y Satarco nivel 55,
// según las notas de parche). Fuente: capturas del juego en inglés (Regnum/Crafting/Realm Bosses),
// 2026-12-11. Nombres en español: traducción nuestra.
//
// Reinos: Graj y Krontaron de Ignis (rojo), Sambro y Satarco de Syrtis (verde), Ades y Aysor de Alsius
// (azul). Graj y Sambro salen de las notas de parche; el resto lo confirmó el usuario.
// Todas las recetas: 80% de éxito, nivel de crafting 8, 0 de experiencia. Las de nivel 45 tardan 1 h y
// cuestan 50.000 Monedas Warmaster; las de nivel 55, 2 h y 80.000. La versión a dos manos pide 5
// lingotes más que la de una mano.
// Renders: recortados de las mismas capturas (public/crafteo/armas), fondo negro pasado a transparente.

import type { Boss, BossWeapon, RecipeItem } from './boss-weapons';

const ICON = '/icons/armas/';

const r = (items: [string, number, boolean][]): RecipeItem[] => items.map(([name, qty, loot]) => ({ name, qty, loot }));

const T45 = { quality: 'Superior', rarity: null, durability: 174, itemLevel: 48, reqLevel: 45, craft: { cost: 50000, seconds: 3600, level: 8, success: 80 } };
const T55 = { quality: 'Superior', rarity: null, durability: 194, itemLevel: 58, reqLevel: 55, craft: { cost: 80000, seconds: 7200, level: 8, success: 80 } };

const graj = (ingots: number) => r([
  ['Encantamiento', 2, false], ['Tela de Graj', 10, true], ['Garra de Graj', 40, true],
  ['Lingote de acero fino', ingots, false], ['Venda de Graj', 25, true], ['Alma de Graj', 1, true],
]);
const sambro = r([
  ['Encantamiento', 2, false], ['Ojo de Sambro', 10, true], ['Caparazón de Sambro', 40, true],
  ['Tablón de madera endurecida', 10, false], ['Pico de Sambro', 25, true], ['Alma de Sambro', 1, true],
]);
const ades = r([
  ['Encantamiento', 2, false], ['Pelo de Ades', 10, true], ['Harapos de Ades', 40, true],
  ['Tablón de madera endurecida', 10, false], ['Ojo de Ades', 25, true], ['Espíritu de Ades', 1, true],
]);
const krontaron = (ingots: number) => r([
  ['Encantamiento', 3, false], ['Cadena de Krontaron', 15, true], ['Diente de Krontaron', 50, true],
  ['Lingote de acero fino', ingots, false], ['Cráneo de Krontaron', 30, true], ['Alma de Krontaron', 1, true],
]);
const satarco = (ingots: number) => r([
  ['Encantamiento', 3, false], ['Ojo de Satarco', 15, true], ['Púa de Satarco', 50, true],
  ['Lingote de acero fino', ingots, false], ['Brazalete de Satarco', 30, true], ['Alma de Satarco', 1, true],
]);
const aysor = (ingots: number) => r([
  ['Encantamiento', 3, false], ['Cuerno de Aysor', 15, true], ['Barba de Aysor', 50, true],
  ['Lingote de acero fino', ingots, false], ['Diente de Aysor', 30, true], ['Alma de Aysor', 1, true],
]);

const w = (x: BossWeapon) => x;

export const REALM_BOSSES: Boss[] = [
  {
    id: 'graj', name: 'Graj', realm: 'rojo', group: 'Nivel 45', render: '/crafteo/armas/graj.webp',
    weapons: [
      w({ ...T45, name: 'Martillo a dos manos de Graj', category: 'Martillo', icon: `${ICON}martillo.svg`, material: 'Acero fino', bcmt: 24,
        damage: [['aplastante', 285, 305]], speed: 'Lenta', range: 0, weight: 9, requires: 'Bárbaro',
        bonuses: [['Constitución', '+5'], ['Resistencia a aplastante', '+5%'], ['Chance de crítico', '+24%']], recipe: graj(15) }),
      // El mínimo se lee mal en la captura: 127 o 177
      w({ ...T45, name: 'Martillo de Graj', category: 'Martillo', icon: `${ICON}martillo.svg`, material: 'Acero fino', bcmt: 24,
        damage: [['aplastante', 127, 217]], damageUnsure: true, speed: 'Media', range: 0, weight: 6, requires: 'Guerrero',
        bonuses: [['Constitución', '+5'], ['Resistencia a aplastante', '+5%'], ['Chance de crítico', '+24%']], recipe: graj(10) }),
    ],
  },
  {
    id: 'sambro', name: 'Sambro', realm: 'verde', group: 'Nivel 45', render: '/crafteo/armas/sambro.webp',
    weapons: [
      w({ ...T45, name: 'Arco de Sambro', category: 'Arco Corto', icon: `${ICON}arco-corto.svg`, material: 'Madera endurecida fina', bcmt: 20,
        damage: [['punzante', 75, 92]], speed: 'Media', range: 20, weight: 4, requires: 'Arquero',
        bonuses: [['Destreza', '+5'], ['Resistencia a punzante', '+5%'], ['Chance de crítico', '+20%']], recipe: sambro }),
      w({ ...T45, name: 'Arco largo de Sambro', category: 'Arco Largo', icon: `${ICON}arco-largo.svg`, material: 'Madera endurecida fina', bcmt: 20,
        damage: [['punzante', 67, 85]], speed: 'Media', range: 25, weight: 5, requires: 'Arquero',
        bonuses: [['Destreza', '+5'], ['Resistencia a punzante', '+5%'], ['Chance de crítico', '+20%']], recipe: sambro }),
    ],
  },
  {
    id: 'ades', name: 'Ades', realm: 'azul', group: 'Nivel 45', render: '/crafteo/armas/ades.webp',
    weapons: [
      w({ ...T45, name: 'Báculo de Ades', category: 'Báculo', icon: `${ICON}baculo.svg`, material: 'Madera endurecida fina', bcmt: 12,
        damage: [['hielo', 33, 60]], speed: 'Media', range: 30, weight: 5, requires: 'Mago',
        bonuses: [['Resistencia a hielo', '+5%'], ['Inteligencia', '+5'], ['Chance de crítico', '+12%']], recipe: ades }),
    ],
  },
  {
    id: 'krontaron', name: 'Krontaron', realm: 'rojo', group: 'Nivel 55', render: '/crafteo/armas/krontaron.webp',
    weapons: [
      w({ ...T55, name: 'Maza a dos manos de Krontaron', category: 'Maza', icon: `${ICON}maza.svg`, material: 'Acero fino', bcmt: 24,
        damage: [['aplastante', 343, 370]], speed: 'Lenta', range: 0, weight: 10, requires: 'Bárbaro',
        bonuses: [['Fuerza', '+7'], ['Resistencia a aplastante', '+7%'], ['Chance de crítico', '+24%']], recipe: krontaron(20) }),
      w({ ...T55, name: 'Maza de Krontaron', category: 'Maza', icon: `${ICON}maza.svg`, material: 'Acero fino', bcmt: 24,
        damage: [['aplastante', 190, 220]], speed: 'Media', range: 0, weight: 6, requires: 'Guerrero',
        bonuses: [['Fuerza', '+7'], ['Resistencia a aplastante', '+7%'], ['Chance de crítico', '+24%']], recipe: krontaron(15) }),
    ],
  },
  {
    id: 'satarco', name: 'Satarco', realm: 'verde', group: 'Nivel 55', render: '/crafteo/armas/satarco.webp',
    weapons: [
      w({ ...T55, name: 'Espada a dos manos de Satarco', category: 'Espada', icon: `${ICON}espada.svg`, material: 'Acero fino', bcmt: 24,
        damage: [['cortante', 320, 390]], speed: 'Lenta', range: 0, weight: 17, requires: 'Bárbaro',
        bonuses: [['Fuerza', '+7'], ['Resistencia a cortante', '+7%'], ['Chance de crítico', '+24%']], recipe: satarco(20) }),
      w({ ...T55, name: 'Espada de Satarco', category: 'Espada', icon: `${ICON}espada.svg`, material: 'Acero fino', bcmt: 24,
        damage: [['cortante', 195, 215]], speed: 'Media', range: 0, weight: 9, requires: 'Guerrero',
        bonuses: [['Constitución', '+7'], ['Resistencia a cortante', '+7%'], ['Chance de crítico', '+24%']], recipe: satarco(15) }),
    ],
  },
  {
    id: 'aysor', name: 'Aysor', realm: 'azul', group: 'Nivel 55', render: '/crafteo/armas/aysor.webp',
    weapons: [
      w({ ...T55, name: 'Garrote a dos manos de Aysor', category: 'Garrote', icon: `${ICON}garrote.svg`, material: 'Madera endurecida fina', bcmt: 24,
        damage: [['aplastante', 330, 375]], speed: 'Lenta', range: 0, weight: 10, requires: 'Bárbaro',
        bonuses: [['Fuerza', '+7'], ['Resistencia a aplastante', '+7%'], ['Chance de crítico', '+24%']], recipe: aysor(20) }),
      w({ ...T55, name: 'Garrote de Aysor', category: 'Garrote', icon: `${ICON}garrote.svg`, material: 'Madera endurecida fina', bcmt: 24,
        damage: [['aplastante', 255, 275]], speed: 'Lenta', range: 0, weight: 7, requires: 'Guerrero',
        bonuses: [['Fuerza', '+7'], ['Resistencia a aplastante', '+7%'], ['Chance de crítico', '+24%']], recipe: aysor(15) }),
    ],
  },
];
