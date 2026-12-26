---
paths:
  - "src/lib/engine/**"
  - "src/lib/powers.ts"
  - "src/lib/weaponAttributes.ts"
  - "src/lib/muescas.ts"
  - "src/hooks/useBuild*.ts"
  - "scripts/armor-check.mjs"
---

# Motor de cálculo
- La fuente es `Formulas.md`. Armaduras: `docs/ARMADURA.md`. Poderes: `docs/ESCENARIO-PODERES.md`, con sus "Trampas conocidas". Leer el que corresponda antes de tocar.
- **No inventar números del juego.** Lo que no salga de una captura o del usuario se marca como estimado.
- Las mejoras de armadura se cuentan en un solo lugar (`typeResistancePct`). Sumarlas en otro las duplica.
- El daño especial no se multiplica con el crítico, y solo lo reduce el factor de protección.
- La simulación con y sin poderes usa la misma semilla: no romper esa comparación.
- `npm run check:armor` tiene que dar igual. Si una fórmula cambia a propósito, actualizar el caso de referencia y los números de `e2e/`, y explicar por qué.
- El motor son funciones puras: sin React ni `localStorage`.
