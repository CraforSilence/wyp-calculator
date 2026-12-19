// Mejoras de material: recetas que pasan un arma o armadura al material siguiente.
// Fuente: capturas del juego (cliente en inglés) y un cálculo de costos público, pasados por el
// usuario el 2026-12-11. Nombres en español de los materiales: parche 1.30.
//
// El ícono "W" del costo en el juego son Monedas Warmaster (el cálculo lo confirma: 2000 W = 2.000 WMC).

export type Price = { gold?: number; wmc?: number };

export type UpgradeStep = {
  from: string;
  to: string;
  craftingLevel?: number;
  success: number;
  /** Tiempo en segundos */
  seconds?: number;
  /** Experiencia que da: el número y, si el juego lo muestra, el rango entre paréntesis */
  exp?: string;
  /** Lo que pide la receta de mejora (sale del tooltip; el salto a Xymerald no lo tiene) */
  items?: { name: string; qty: number }[];
  /** Mismo paso en todas las líneas de material */
  shared?: boolean;
  cost: Price;
  /** Datos extra del cálculo que no salen de las recetas (Ámbares, set completo). El desglose en sí
   *  se calcula con las recetas reales (breakdown.ts); los stages/raw/total cargados acá quedan
   *  como referencia de las imágenes originales y coinciden con el cálculo. */
  breakdown?: UpgradeBreakdown;
};

// Un paso intermedio: con qué se hace, cuánto sale y con qué probabilidad
export type CraftStage = {
  output: string;
  qty: number;
  inputs: { name: string; qty: number }[];
  unitCost: Price;
  success: number;
};

export type UpgradeBreakdown = {
  raw: { name: string; qty: number }[];
  stages: CraftStage[];
  /** Total por pieza, sin contar fallos */
  total: Price;
  /** Lo que entra a la mejora cuando no hay tooltip con los ítems */
  final?: { name: string; qty: number }[];
  /** Para llegar a 100% de éxito: cuántos hacen falta y el precio de cada uno */
  booster?: { name: string; qty: number; cost: Price };
  /** Set de campeón de mago, 4 piezas, tal cual el cálculo. Sus WMC (25.000) superan 4 × 5.000:
   *  incluyen crafteos previos que también piden WMC y que todavía no están detallados. */
  set?: { pieces: number; raw: { name: string; qty: number }[]; total: Price };
};

export type UpgradeLine = {
  id: string;
  label: string;
  /** Materiales en orden, del primero al último */
  tiers: string[];
  /** Ítem cuyo ícono representa al material inicial (los demás usan el primer ítem de la mejora que lleva a él) */
  baseIcon?: string;
  steps: UpgradeStep[];
};

/** Ítem cuyo ícono representa a un material de la línea: el inicial su `baseIcon`, el resto el primer ítem de su mejora. */
export function tierIconItem(line: UpgradeLine, tier: string): string | undefined {
  if (tier === line.tiers[0]) return line.baseIcon;
  const step = line.steps.find((s) => s.to === tier);
  return (step?.items ?? step?.breakdown?.final)?.[0]?.name;
}

// Último salto, a Xymerald: igual para metales, maderas y telas (confirmado en las tres recetas del
// juego, capturas del 2026-12-11). Pide 10 Xymerald + 5 Encantamientos. Cada Xymerald lleva
// 2 Encantamientos + 10 Minerales de xymerald, así que de los 25 Encantamientos 20 van a los
// Xymerald y 5 a la mejora. WMC: 25 × 250 + 50.000 = 56.250. Oro: 10 × 500.000 = 5.000.000.
const xymeraldStep = (from: string, to: string): UpgradeStep => ({
  from, to, success: 50, shared: true, craftingLevel: 9, seconds: 5 * 3600 + 32 * 60, exp: '230',
  items: [{ name: 'Xymerald', qty: 10 }, { name: 'Encantamiento', qty: 5 }],
  cost: { wmc: 50000 },
  breakdown: {
    raw: [
      { name: 'Mineral de xymerald', qty: 100 },
      { name: 'Esencia de enemigo', qty: 625 },
      { name: 'Huesos de enemigo', qty: 125 },
    ],
    stages: [
      {
        output: 'Encantamiento', qty: 25,
        inputs: [{ name: 'Esencia de enemigo', qty: 625 }, { name: 'Huesos de enemigo', qty: 125 }],
        unitCost: { wmc: 250 }, success: 90,
      },
      {
        output: 'Xymerald', qty: 10,
        inputs: [{ name: 'Mineral de xymerald', qty: 100 }, { name: 'Encantamiento', qty: 20 }],
        unitCost: { gold: 500000 }, success: 50,
      },
    ],
    total: { wmc: 56250, gold: 5000000 },
    booster: { name: 'Ámbar turquesa superior', qty: 1, cost: { wmc: 20000 } },
  },
});

export const UPGRADE_LINES: UpgradeLine[] = [
  {
    id: 'telas',
    label: 'Telas',
    tiers: ['Tela', 'Tela fina', 'Tejido etéreo', 'Seda real', 'Tejido de Xymerald'],
    steps: [
      {
        from: 'Tela', to: 'Tela fina', craftingLevel: 6, success: 95, seconds: 26 * 60 + 40, exp: '0 (100-100)',
        items: [{ name: 'Tela fina de algodón', qty: 10 }, { name: 'Encantamiento menor', qty: 5 }],
        cost: { gold: 30000, wmc: 0 },
      },
      {
        from: 'Tela fina', to: 'Tejido etéreo', craftingLevel: 8, success: 90, seconds: 110 * 60, exp: '82 (165-83)',
        items: [{ name: 'Tela de tejido etéreo', qty: 10 }, { name: 'Encantamiento menor', qty: 5 }],
        cost: { wmc: 2000 },
        breakdown: {
          raw: [
            { name: 'Savia de árbol', qty: 300 },
            { name: 'Cápsulas de algodón', qty: 100 },
            { name: 'Esencia de enemigo', qty: 150 },
          ],
          stages: [
            { output: 'Jabón de savia de árbol', qty: 20, inputs: [{ name: 'Savia de árbol', qty: 300 }], unitCost: { wmc: 100 }, success: 90 },
            { output: 'Encantamiento menor', qty: 15, inputs: [{ name: 'Esencia de enemigo', qty: 150 }], unitCost: { gold: 15000 }, success: 95 },
            {
              output: 'Tela de tejido etéreo', qty: 10,
              inputs: [{ name: 'Cápsulas de algodón', qty: 100 }, { name: 'Jabón de savia de árbol', qty: 20 }, { name: 'Encantamiento menor', qty: 10 }],
              unitCost: { wmc: 100 }, success: 90,
            },
          ],
          total: { wmc: 5000, gold: 225000 },
          booster: { name: 'Ámbar turquesa', qty: 1, cost: { wmc: 5000 } },
          set: {
            pieces: 4,
            raw: [
              { name: 'Savia de árbol', qty: 1200 },
              { name: 'Cápsulas de algodón', qty: 400 },
              { name: 'Esencia de enemigo', qty: 600 },
            ],
            total: { wmc: 25000, gold: 900000 },
          },
        },
      },
      {
        from: 'Tejido etéreo', to: 'Seda real', craftingLevel: 9, success: 80, seconds: 5 * 3600 + 32 * 60, exp: '230',
        items: [{ name: 'Tela de seda real', qty: 10 }, { name: 'Encantamiento', qty: 5 }],
        cost: { wmc: 40000 },
      },
      xymeraldStep('Seda real', 'Tejido de Xymerald'),
    ],
  },
  {
    id: 'metales',
    label: 'Metales',
    tiers: ['Hierro', 'Acero', 'Acero fino', 'Aleación de acero', 'Xymerald'],
    baseIcon: 'Lingote de hierro',
    steps: [
      {
        from: 'Hierro', to: 'Acero', craftingLevel: 6, success: 95, seconds: 26 * 60 + 40, exp: '0 (100-100)',
        items: [{ name: 'Lingote de acero', qty: 10 }, { name: 'Encantamiento menor', qty: 5 }],
        cost: { gold: 50000, wmc: 0 },
      },
      {
        from: 'Acero', to: 'Acero fino', craftingLevel: 8, success: 90, seconds: 110 * 60, exp: '82 (165-83)',
        items: [{ name: 'Lingote de acero fino', qty: 10 }, { name: 'Encantamiento menor', qty: 5 }],
        cost: { wmc: 2000 },
      },
      {
        // WMC: 10×600 + 20×100 + 15×250 + 10×600 + 40.000 = 57.750, igual que el cálculo.
        // De los 15 encantamientos, 5 van a la receta de mejora y 10 a los lingotes (deducido).
        from: 'Acero fino', to: 'Aleación de acero', craftingLevel: 9, success: 80, seconds: 5 * 3600 + 32 * 60, exp: '230',
        items: [{ name: 'Lingote de aleación de acero', qty: 10 }, { name: 'Encantamiento', qty: 5 }],
        cost: { wmc: 40000 },
        breakdown: {
          raw: [
            { name: 'Mineral de titanio', qty: 100 },
            { name: 'Mineral de hierro', qty: 90 },
            { name: 'Mineral de carbón', qty: 200 },
            { name: 'Tronco de nogal', qty: 100 },
            { name: 'Huesos de enemigo', qty: 75 },
            { name: 'Esencia de enemigo', qty: 375 },
          ],
          stages: [
            { output: 'Lingote de titanio', qty: 10, inputs: [{ name: 'Mineral de titanio', qty: 100 }], unitCost: { wmc: 600 }, success: 80 },
            {
              output: 'Carbón', qty: 20,
              inputs: [{ name: 'Mineral de carbón', qty: 200 }, { name: 'Tronco de nogal', qty: 100 }],
              unitCost: { wmc: 100 }, success: 90,
            },
            {
              output: 'Encantamiento', qty: 15,
              inputs: [{ name: 'Huesos de enemigo', qty: 75 }, { name: 'Esencia de enemigo', qty: 375 }],
              unitCost: { wmc: 250 }, success: 90,
            },
            {
              output: 'Lingote de aleación de acero', qty: 10,
              inputs: [
                { name: 'Lingote de titanio', qty: 10 }, { name: 'Mineral de hierro', qty: 90 },
                { name: 'Carbón', qty: 20 }, { name: 'Encantamiento', qty: 10 },
              ],
              unitCost: { wmc: 600 }, success: 80,
            },
          ],
          total: { wmc: 57750 },
          booster: { name: 'Ámbar turquesa', qty: 2, cost: { wmc: 5000 } },
        },
      },
      xymeraldStep('Aleación de acero', 'Xymerald'),
    ],
  },
  {
    id: 'maderas',
    label: 'Maderas',
    tiers: ['Madera fina', 'Madera endurecida', 'Madera endurecida fina', 'Madera reforzada', 'Lámina de Xymerald'],
    baseIcon: 'Tablón de madera fina',
    steps: [
      {
        from: 'Madera fina', to: 'Madera endurecida', craftingLevel: 6, success: 95, seconds: 26 * 60 + 40, exp: '0 (100-100)',
        items: [{ name: 'Tablón de madera endurecida', qty: 10 }, { name: 'Encantamiento menor', qty: 5 }],
        cost: { gold: 30000, wmc: 0 },
      },
      {
        from: 'Madera endurecida', to: 'Madera endurecida fina', craftingLevel: 8, success: 90, seconds: 110 * 60, exp: '82 (165-83)',
        items: [{ name: 'Tablón de madera endurecida fina', qty: 10 }, { name: 'Encantamiento menor', qty: 5 }],
        cost: { wmc: 2000 },
      },
      {
        // Mismo esquema que la Aleación de acero: resina en lugar de titanio y troncos en lugar de
        // mineral de hierro. WMC: 10×600 + 20×100 + 15×250 + 10×600 + 40.000 = 57.750.
        // Troncos de nogal: 90 para los tablones + 100 para el carbón.
        from: 'Madera endurecida fina', to: 'Madera reforzada', craftingLevel: 9, success: 80, seconds: 5 * 3600 + 32 * 60, exp: '230',
        items: [{ name: 'Tablón de madera reforzada', qty: 10 }, { name: 'Encantamiento', qty: 5 }],
        cost: { wmc: 40000 },
        breakdown: {
          raw: [
            { name: 'Savia de árbol', qty: 100 },
            { name: 'Tronco de nogal', qty: 190 },
            { name: 'Mineral de carbón', qty: 200 },
            { name: 'Huesos de enemigo', qty: 75 },
            { name: 'Esencia de enemigo', qty: 375 },
          ],
          stages: [
            { output: 'Resina', qty: 10, inputs: [{ name: 'Savia de árbol', qty: 100 }], unitCost: { wmc: 600 }, success: 80 },
            {
              output: 'Carbón', qty: 20,
              inputs: [{ name: 'Mineral de carbón', qty: 200 }, { name: 'Tronco de nogal', qty: 100 }],
              unitCost: { wmc: 100 }, success: 90,
            },
            {
              output: 'Encantamiento', qty: 15,
              inputs: [{ name: 'Huesos de enemigo', qty: 75 }, { name: 'Esencia de enemigo', qty: 375 }],
              unitCost: { wmc: 250 }, success: 90,
            },
            {
              output: 'Tablón de madera reforzada', qty: 10,
              inputs: [
                { name: 'Resina', qty: 10 }, { name: 'Tronco de nogal', qty: 90 },
                { name: 'Carbón', qty: 20 }, { name: 'Encantamiento', qty: 10 },
              ],
              unitCost: { wmc: 600 }, success: 80,
            },
          ],
          total: { wmc: 57750 },
          booster: { name: 'Ámbar turquesa', qty: 2, cost: { wmc: 5000 } },
        },
      },
      xymeraldStep('Madera reforzada', 'Lámina de Xymerald'),
    ],
  },
];

// Mismo orden que el parche 1.30: metales, maderas, telas
const ORDER = ['metales', 'maderas', 'telas'];
UPGRADE_LINES.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

/** "01:50:00" como lo muestra el juego */
export function formatHms(totalSeconds: number): string {
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}
