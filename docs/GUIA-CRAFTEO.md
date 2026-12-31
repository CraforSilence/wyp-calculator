# Guía de crafteo

El menú **Crafteo** tiene cuatro páginas:

| Ruta | Pestañas | Qué muestra |
|---|---|---|
| `/crafteo` | Armas · Arcos · Báculos | Tabla de daño (+X) por material, calidad y rareza ([CRAFTEO.md](CRAFTEO.md)) |
| `/crafteo/armas-y-armaduras` | Armas · Armaduras · Joyería, con índice por jefe | Equipo que se craftea, con stats y receta |
| `/crafteo/materiales` | Materiales · Mapa · Mejoras · Simular | Recetas de materiales, dónde se recolectan, mejoras de material y simulador |
| `/crafteo/items` | Artefacto de Transmutación | Ítems especiales que modifican el equipo; una pestaña por ítem |

`materiales` se arma en `MaterialsGuide.tsx` y `armas-y-armaduras` en `GearGuide.tsx`, dentro de `src/components/crafting-guide/`. `items` usa
`GuidePage.tsx`, y cada pestaña es una entrada de `ITEM_TOPICS` en `topics.tsx`.

- Lo elegido va en la URL (`/crafteo/materiales#mapa/iron`) para compartirlo. Los links viejos (`#mapa`) siguen andando.
- El menú de arriba y el inicio llevan directo al mapa (`/crafteo/materiales#mapa`, "Mapa de materiales").
- La navegación de `materiales` y `armas-y-armaduras` es la misma: `CraftNav` (pestañas arriba, índice al costado, desplegable en
  celular). Los grupos de recetas están en `MATERIAL_GROUPS` (`src/data/materials.ts`).
- Para sumar una pestaña: un componente en esa carpeta, una entrada en `KINDS`, `GEAR` o `ITEM_TOPICS` y
  sus textos en `src/i18n/en.ts`.

## Armas, armaduras y joyería

`GearGuide.tsx`. Se navega en dos pasos que se ven distintos a propósito (antes eran tres filas de botones iguales y
mareaba): **qué craftear** (pestañas de arriba) y **de dónde sale** (índice al costado, agrupado; en pantallas chicas,
un desplegable). No sumar una tercera fila: un jefe o conjunto nuevo es otra entrada en `GEAR`.

- La URL guarda los dos: `#armaduras/thorkul`. Los links viejos (`#jefes`, `#superjefes`, `#magnanita`) siguen andando.
- Al cambiar de tipo sigue en el mismo jefe si tiene algo de ese tipo. La subclase también se mantiene.

### Armas de jefes

`BossWeapons.tsx`, con tres categorías:

| Categoría | Datos | Fuente |
|---|---|---|
| Superjefes (Daen Rha, Evendim, Thorkul) | `src/data/boss-weapons.ts` | Capturas del cliente en español (Nayru, se le da crédito al pie) |
| Dragones (Alasthor, Tenax, Vesper) | `src/data/dragon-weapons.ts` | Capturas del cliente en inglés |
| Jefes de reino (Ades, Graj, Sambro nivel 45; Aysor, Krontaron, Satarco nivel 55) | `src/data/realm-boss-weapons.ts` | Capturas del cliente en inglés |

- **Color de reino** (`realm` de cada jefe): rojo Ignis (Daen Rha, Tenax, Graj, Krontaron), verde Syrtis (Evendim,
  Vesper, Sambro, Satarco), azul Alsius (Thorkul, Alasthor, Ades, Aysor).
- **Receta**: los superjefes la arman con `recipeFor()` según su botín (arcos y báculos llevan tablón y 10 lingotes;
  cuerpo a cuerpo, 20 lingotes). Dragones y jefes de reino traen `recipe` propia en cada arma, y `craft` con costo,
  tiempo, nivel y éxito cuando cambian por arma.
- **Render del arma** (`render` del jefe): recorte del modelo 3D de las capturas, con el fondo negro pasado a
  transparente, en `public/crafteo/armas/`. Por ahora solo jefes de reino.
- **Pendientes**: el mínimo de daño del Martillo de Graj de una mano se lee mal (127 o 177; marcado con
  `damageUnsure`). Los nombres de dragones y jefes de reino en español son traducción nuestra. Los de superjefes en
  inglés también.

### Sets de Magnanita

`MagnaniteSets.tsx` + `src/data/magnanite-sets.ts`. Protecciones, armadura y bonus de set se leen de
`DEFAULT_ARMOR_SETS` (los mismos datos que la calculadora de armaduras). La receta: 1 Kit de armadura básico + N
Lingotes de magnanita por pieza; cada lingote suma 15.000 Monedas Warmaster y 100.000 s (1 d 03:46:40).

### Joyería

`JewelryCraft.tsx` + `src/data/craft-jewelry.ts`: joyas por jefe, evento o mercader, con sus bonus y receta
(`RecipeBox`, el mismo de las armas de jefes). Las del mercader no se craftean: muestran el precio en oro. Las 9 de
superjefes comparten cantidades. Son las mismas que se cargan en `/joyeria` ([PRECARGADOS.md](PRECARGADOS.md)).

## Materiales y mejoras

### Materiales

`Materials.tsx` + `src/data/materials.ts`: las 25 recetas del Craftmaster, en el orden del juego (capturas del cliente
en español).

- Buscador por material o ingrediente, sin distinguir tildes (`norm()`).
- Los ingredientes que también se craftean son links a su receta.
- "Se usa en" sale de `usagesOf()`: recetas de materiales y mejoras que piden ese ítem.

### Mejoras

`Upgrades.tsx` + `src/data/upgrades.ts`: metales, maderas y telas, cada salto con nivel, éxito, tiempo, experiencia,
ítems y costo. El salto final a Xymerald es igual en las tres líneas (`xymeraldStep()`).

**El desglose ("Ver cálculo completo") se calcula** con las recetas reales en `src/data/breakdown.ts`: expande cada
ítem que se craftea hasta los materiales crudos y suma costos. Coincide exacto con las imágenes de la comunidad en los
6 saltos que las tenían. Lo único que no sale de las recetas (Ámbares para el 100% y el set de campeón) queda cargado
en `breakdown` del salto. Si se corrige una receta en `materials.ts`, todos los desgloses se actualizan.

### Simular mejora

`UpgradeSimulator.tsx` + `src/data/upgrade-sim.ts`. Decisiones del usuario (2026-12-11):

- **Solo armas** por ahora. Armaduras cuando haya tooltips de una misma pieza en dos materiales.
- Se elige tipo de arma, material, **calidad** y rareza. El **(+X) es fijo**: sale de la fórmula de la Tabla de daño.
- Muestra el material siguiente y la **máxima mejora** (Xymerald o Lámina de Xymerald), con el costo de todos los saltos.
- El daño base y los tipos de daño no cambian. El **crítico sube** según el crítico de cada material (parche 1.30);
  confirmado en arcos, estimado en el resto.
- Bonus, gema, peso y durabilidad se muestran iguales, marcados "sin confirmar".
- Hierro no tiene tooltips: su base (6) sale del patrón de +8 por escalón.
- Los campos numéricos no aceptan negativos.

### Mapa de materiales

`ResourceMap.tsx` + `src/data/resource-map.ts` + `public/crafteo/mapa-materiales.webp`. Relevamiento de **REDO**:
el usuario pidió darle crédito porque no hay otro lugar donde verlo ("By REDO" sobre el mapa y al pie).

Cómo se pasó la imagen original (scripts fuera del repo):

1. Cada zona se detectó por color, con relleno desde una semilla por zona. Las zonas semitransparentes (carbón,
   nogal) se tomaron por su borde claro.
2. El contorno exterior de cada zona se convirtió en un polígono y se simplificó (Douglas-Peucker).
3. Se verificó que no quedara ninguna mancha con color de leyenda sin cubrir.
4. El mapa base es la misma imagen sin las zonas, la leyenda ni la marca de agua (relleno con el terreno de alrededor).

Son 58 zonas de 13 materiales. Las coordenadas están en píxeles del mapa base (1500×1503). "Se usa para" de cada
material sale de `usagesOf()`.

## Ítems de crafteo

### Artefacto de Transmutación

`TransmutationArtifact.tsx` + `src/data/transmutation.ts`. Muestra a la vista, sin selector, qué se puede cambiar y qué no.

- **Se puede** (usuario, 2026-12-29): los cinco atributos entre sí, daño físico por físico, daño mágico por mágico,
  resistencia física por física y resistencia mágica por mágica (si el ítem ya la trae).
- **No se puede**: pasar de físico a mágico (ni en daño ni en resistencia), velocidad de invocación por velocidad de
  ataque, salud por maná, ni cambiar la chance de crítico o el bonus de armadura. Tampoco cuentan las resistencias que
  dan las mejoras de armadura: solo las que el ítem trae como modificador.
- Faltan la receta y el costo.

## Íconos de ítems

`public/crafteo/iconos/` y `src/data/item-icons.ts`: recortes de las capturas de crafteo (ícono grande de "Ítem a
obtener" para los materiales que se craftean; ícono chico de "Ítems necesarios" para los crudos). `ItemIcon` los busca
por nombre sin importar tildes; si un ítem no tiene ícono, no muestra nada. Falta el botín propio de cada jefe.

## Estilo

Las páginas de Crafteo marcaron el criterio que después se aplicó a toda la web: letra un escalón más grande, grises de
texto más claros, cantidades en ámbar, flechas ">" en ámbar (celeste en el salto final a Xymerald), éxito en verde,
verde lima o naranja según el porcentaje, y los íconos de stats y daño de `src/components/ui/LabelWithIcon.tsx`.
