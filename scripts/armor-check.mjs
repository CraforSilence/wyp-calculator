// Chequeo del cálculo de armaduras con el motor real (src/lib/engine), sin navegador ni Next.
//
// Compila con el TypeScript del proyecto los archivos del motor que no dependen de React
// (armor.ts, constants.ts, resistance.ts, y de data/ default-armor.ts, armor-families.ts y superbosses.ts) en una carpeta temporal y
// recalcula el caso de referencia de docs/ARMADURA.md: set Élite contra Dragón para un Caballero.
// Si un número cambia, avisa y sale con error. Si el cambio de fórmula fue a propósito,
// actualizá ESPERADO acá y la tabla del doc.
//
// Uso: node scripts/armor-check.mjs

import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const ts = require('typescript');

const FILES = ['src/lib/engine/armor.ts', 'src/lib/engine/constants.ts', 'src/lib/engine/resistance.ts', 'src/data/default-armor.ts',
  'src/data/armor-families.ts', 'src/data/superbosses.ts'];
const out = mkdtempSync(join(tmpdir(), 'wyp-armor-'));
try {
  for (const f of FILES) {
    const { outputText } = ts.transpileModule(readFileSync(join(ROOT, f), 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    });
    // Los imports de tipos desaparecen al compilar; los demás ('./x' o '@/.../x') quedan en la misma carpeta
    writeFileSync(join(out, basename(f, '.ts') + '.cjs'), outputText.replace(/require\("(?:\.|@(?:\/\w+)+)\/([\w-]+)"\)/g, 'require("./$1.cjs")'));
  }
  const { calcTotalProtection, allArmorBonuses, isEmptyArmorPiece } = require(join(out, 'armor.cjs'));
  const { totalResistancePct, applyDamageReduction } = require(join(out, 'resistance.cjs'));
  const { ARMOR_CLASSES } = require(join(out, 'constants.cjs'));
  const armorData = require(join(out, 'default-armor.cjs'));
  const defaults = Object.values(armorData).find(Array.isArray);

  // --- El caso de referencia ---
  const AC = ARMOR_CLASSES.Caballero;
  const pf = (c, p, a, f, h, e) => ({ cortante: c, punzante: p, aplastante: a, fuego: f, hielo: h, electrico: e });
  const pc = (slot, pba, bcmt, f, bonuses, upgrades = []) => ({ slot, pba, bcmt, protectionFactors: f, bonusProteccionPct: {}, bonuses, upgrades });
  const B = (type, value) => ({ type, value });
  const P2 = { type: 'punzante', value: 2 }, C2 = { type: 'cortante', value: 2 };
  const N = pf('Normal', 'Normal', 'Normal', 'Normal', 'Normal', 'Normal');
  const escudo = pc('escudo', 230, 8, pf('Mala', 'Buena', 'Mala', 'Mala', 'Muy Buena', 'Normal'), [B('constitucion', 5), B('vida', 98)]);
  const elite = {
    pieces: {
      pechera: pc('pechera', 226, 8, pf('Muy Buena', 'Buena', 'Mala', 'Buena', 'Mala', 'Muy Mala'), [B('constitucion', 5), B('armaduraPct', 5)], [P2]),
      casco: pc('casco', 230, 10, pf('Normal', 'Mala', 'Mala', 'Muy Buena', 'Muy Mala', 'Muy Buena'), [B('resistirMagico', 2), B('constitucion', 5)], [P2]),
      perneras: pc('perneras', 230, 7, N, [B('velocidadAtaque', 5), B('mana', 90)], [P2]),
      hombreras: pc('hombreras', 230, 8, pf('Buena', 'Muy Buena', 'Muy Mala', 'Normal', 'Normal', 'Mala'), [B('constitucion', 4), B('velocidadIncantacion', 5)], [C2]),
      guanteletes: pc('guanteletes', 230, 11, pf('Normal', 'Normal', 'Muy Buena', 'Mala', 'Mala', 'Normal'), [B('resistirAplastante', 2), B('critChance', 20), B('bonusCuracion', 2), B('concentracion', 2)], [P2]),
      escudo,
    },
    bonusConjunto: [],
  };
  const dr = defaults.find((s) => s.id === 'dragon-guerrero');
  const dragon = {
    // 2 mejoras por pieza (el máximo de Dragón en guerreros): 10% punzante y 10% cortante, y el mismo escudo
    pieces: { ...Object.fromEntries(Object.entries(dr.pieces).map(([k, p]) => [k, { ...p, upgrades: [P2, C2] }])), escudo },
    bonusConjunto: dr.bonusConjuntoPorSubclase.Caballero,
  };

  // Como simulation.ts (buildEffectiveArmorSet): los bonus "Resistir" de piezas y conjunto pasan a resistencias.
  // Las mejoras NO se suman acá: las suma typeResistancePct pieza por pieza.
  const MAP = { resistirFisico: ['g', 'fisico'], resistirMagico: ['g', 'magico'], resistirFuego: ['t', 'fuego'], resistirHielo: ['t', 'hielo'],
    resistirElectricidad: ['t', 'electrico'], resistirAplastante: ['t', 'aplastante'], resistirCortante: ['t', 'cortante'], resistirPunzante: ['t', 'punzante'] };
  const efectivo = (s) => {
    const a = { ...s, bonusArmaduraPct: 0, generalResistance: { fisico: 0, magico: 0 }, typeResistance: {}, barrierPoints: {}, meleeDmgReductionPct: 0, rangedDmgReductionPct: 0 };
    for (const b of allArmorBonuses(a)) {
      const m = MAP[b.type];
      if (!m) continue;
      if (m[0] === 'g') a.generalResistance[m[1]] += b.value;
      else a.typeResistance[m[1]] = (a.typeResistance[m[1]] || 0) + b.value;
    }
    return a;
  };
  const golpe = (a, prot, dmg) => applyDamageReduction(dmg, {}, prot, a, true, {}, () => 0).finalDamage; // piso fijo en 4%

  const calc = (s) => {
    const a = efectivo(s), prot = calcTotalProtection(a, AC);
    const sum = (ts) => Math.round(ts.reduce((x, t) => x + prot.perType[t], 0));
    return {
      fisica: sum(['cortante', 'punzante', 'aplastante']),
      magica: sum(['fuego', 'hielo', 'electrico']),
      resCortante: +totalResistancePct(a, 'cortante').toFixed(1),
      resPunzante: +totalResistancePct(a, 'punzante').toFixed(1),
      resAplastante: +totalResistancePct(a, 'aplastante').toFixed(1),
      cortante500: golpe(a, prot, { cortante: 500 }),
      cortante1000: golpe(a, prot, { cortante: 1000 }),
      punzante1000: golpe(a, prot, { punzante: 1000 }),
      aplastante1000: golpe(a, prot, { aplastante: 1000 }),
    };
  };

  const ESPERADO = {
    elite: { fisica: 885, magica: 861, resCortante: 2, resPunzante: 8, resAplastante: 2, cortante500: 184, cortante1000: 674, punzante1000: 624, aplastante1000: 736 },
    dragon: { fisica: 805, magica: 827, resCortante: 23.5, resPunzante: 23.5, resAplastante: 15, cortante500: 184, cortante1000: 566, punzante1000: 548, aplastante1000: 629 },
  };
  const obtenido = { elite: calc(elite), dragon: calc(dragon) };
  console.table(obtenido);

  const fallas = [];
  for (const set of Object.keys(ESPERADO)) for (const [k, v] of Object.entries(ESPERADO[set])) {
    if (obtenido[set][k] !== v) fallas.push(`${set}.${k}: esperado ${v}, dio ${obtenido[set][k]}`);
  }
  // Una pieza guardada vacía cuenta como ausente (escudo vacío de un Dragón editado)
  if (!isEmptyArmorPiece(pc('escudo', 0, 0, N, []))) fallas.push('isEmptyArmorPiece: un escudo vacío no cuenta como vacío');
  if (isEmptyArmorPiece(escudo)) fallas.push('isEmptyArmorPiece: un escudo cargado cuenta como vacío');

  if (fallas.length) {
    console.error('\nEl cálculo de armaduras cambió:\n- ' + fallas.join('\n- '));
    process.exitCode = 1;
  } else {
    console.log('\nOK: el cálculo coincide con docs/ARMADURA.md');
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}
