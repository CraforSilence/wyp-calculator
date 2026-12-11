# Simulador de la Caja de Equipamiento: Armas

Está en `/equipamiento`: en las cajas de armas aparecen dos botones grandes arriba, **Bonus de la caja** y **Simulador de la caja** (la elección se mantiene al cambiar de caja). Funciona con **guerreros, arcos y báculos** (desde el 2026-12-03).
Arranqué el 2026-12-03. **Sin publicar ni commitear todavía.**

## Archivos

| Archivo | Qué tiene |
|---|---|
| `src/data/weapon-forge.ts` | Reglas, ítems base, slots y opciones (`FORGE_BOXES`), y `forgeWeaponDamage()` |
| `src/components/equipment/WeaponForge.tsx` | El simulador: selects, elevables, los dos tooltips, el resumen y el botón de guardar |
| `src/app/equipamiento/page.tsx` | Muestra `<WeaponForge>` si la caja elegida tiene entrada en `FORGE_BOXES` |
| `src/i18n/en.ts` | Traducciones (bloque "Simulador de la caja de armas") |

## Reglas del juego (las confirmó el usuario con capturas)

- Cada slot es un **grupo** y en cada grupo se elige **uno solo**:
  1. Daño físico: cortante / aplastante / punzante
  2. Daño mágico: fuego / hielo / eléctrico
  3. Stat: destreza / concentración / chance de crítico / vel. de ataque / vel. de invocación
  4. Extra de la Legendaria: daño crítico / atributo de clase / chance de crítico (L)
- **Legendaria**: los 4 slots son obligatorios y se pueden marcar hasta **2 elevables**.
- **Épica**: no tiene el slot 4 y tiene **1 elevable**.
- En el juego el elevable se sube 3 veces hasta el máximo. Acá no se muestran los pasos, solo "(Elevable a +X)", como en el tooltip del juego.
- Todas las armas traen **"Chance de crítico +10%" fijo**, aparte de los modificadores.

## De dónde sale cada número

- **Base y máximo de cada modificador**: de `EQUIPMENT_BOXES` (`equipment-boxes.ts`), que es la misma tabla de la página. No hay una segunda copia.
- **"Daño (+X)"**: con `craftDamage` de `crafting.ts`, según material, calidad y rareza:
  - Madera fina, Maestre, Legendaria → **+22** (coincide con el tooltip del juego). Épica → +20.
  - Versión "al máximo": **Lámina de Xymerald**, misma calidad → +51 (Legendaria) o +49 (Épica).
- **Paso al motor** (`Weapon`):

  | En el juego | En el motor |
  |---|---|
  | Daño (+X) | `bonusAtributo` |
  | Daño [tipo] +X | `bonusDano` (daño regular, no especial) |
  | Destreza / concentración | `atributos.DXT` / `atributos.FOC` |
  | Chance de crítico (fijo + modificador) | `critChanceExtra` |
  | Daño crítico | `critDmgExtra` |
  | Velocidad de ataque | `attackSpeedPct` |
  | Velocidad de invocación | `castSpeedPct` |
  | Atributo de clase | `atributoClasePct` |

- El resumen (daño, DPS, crítico, velocidad) usa `calcWeaponDamage` con el personaje guardado. Si el personaje no es Arquero, avisa que los números no sirven.

## Ítems base cargados

- **Arco largo de los Ancestros (56)**: Arcos largos, velocidad media, rango 30, durabilidad 168, peso 8. Madera fina, Maestre. Daño 85-120, un solo tipo (punzante por el ícono, sin confirmar). Daño (+22).

- **Arco largo de los Ancestros (59)**: Arcos largos, velocidad media, rango 30, durabilidad 174, peso 8. Sale de la caja en Madera fina, calidad Maestre. Daño 23-38 y 65-89.

## Pendientes / sin confirmar

1. **Chance de crítico del modificador**: el usuario dijo de 10% a 20%, pero la tabla de la caja de arcos dice 13% → 25% (slot 3) y 24% → 30% solo Legendaria (slot 4). El desplegable del slot 4 en el juego muestra "Chance de crítico %" dos veces, lo que apoya la tabla. **Se usan los de la tabla.** Si estuviera mal, se corrige en `equipment-boxes.ts`.
2. **Tipos de daño del Arco largo de los Ancestros**: los leí de los íconos del tooltip como 23-38 cortante y 65-89 punzante. Falta confirmar.
3. Se asume que el material no cambia el daño base (23-38 / 65-89), solo el "Daño (+X)".
4. Agregar otros ítems base de arcos (cortos y largos).
5. **Guerreros y báculos** (agregados 2026-12-03): mismos grupos que arcos, con Fuerza / Inteligencia en lugar de Destreza. Todavía **sin armas cargadas**: el desplegable dice "Todavía no hay armas cargadas" y se ven solo los modificadores (sin tooltip ni resumen). El usuario las pasa más adelante. No hay carga a mano (se probó y se sacó).
   - Báculos: la tabla trae **Salud** (va en el grupo del stat, sin confirmar) y el extra de la Legendaria tiene **Maná %** en vez de Daño crítico. Los dos se muestran pero no cambian el daño.
6. Publicar: `npx vercel --prod`, commit y push. Ojo: en el working tree hay cambios viejos sin commitear que no son de esto.

## Cómo agregar un ítem base

En `FORGE_BOXES[...].bases`, agregar un objeto con nombre, nivel, tipo de ítem, subcategoría, velocidad, rango, durabilidad, peso, `tiposDano`, material y calidad con los que sale de la caja. El material tiene que existir en `CRAFT_FAMILIES` (`crafting.ts`). Si no existe, el "Daño (+X)" da 0.
