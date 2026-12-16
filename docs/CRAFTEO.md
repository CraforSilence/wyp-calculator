# Crafteo

`/crafteo` muestra el **Daño (+X)** que sale en el tooltip de un arma crafteada según su
material, calidad y rareza. Ese (+X) es el BCMT de `Formulas.md` (Bonus de
Calidad-Material-Tipo), el que se suma al bonus de atributo en el paso 2 del daño.

- Datos y fórmula: `src/data/crafting.ts` (`CRAFT_FAMILIES`, `craftDamage`).
- Página: `src/app/crafteo/page.tsx`. Una pestaña por familia y una tabla por material, una
  debajo de la otra con las columnas alineadas.
- Ícono: `public/icons/crafteo.svg`, dibujado a mano con la paleta de `public/icons`. No sale de
  `scripts/build-icons.mjs`, igual que `battlezone.svg`.

## Fórmula

```
daño = floor(factor × (base del material + bonus de calidad + bonus de rareza))
```

Los bonus de calidad y rareza son los mismos para todas las familias. Lo único que cambia es el
`factor`.

| Calidad  | Bonus |   | Rareza     | Bonus |
|----------|------:|---|------------|------:|
| Común    | +0    |   | Mágica     | +0    |
| Mejorado | +4    |   | Épica      | +4    |
| Superior | +8    |   | Legendaria | +6    |
| Gran     | +10   |   |            |       |
| Maestre  | +15   |   |            |       |

| Familia | Factor | Materiales (base) | De dónde sale |
|---|---:|---|---|
| Armas de guerrero | 1 | Acero 14 · Acero fino 22 · Aleación de acero 30 · Xymerald 42 | Tabla del juego (60 celdas, todas coinciden con la suma) |
| Arcos | 0,8 | Madera fina 7 · Madera endurecida 15 · Madera endurecida fina 23 · Madera reforzada 31 · Lámina de Xymerald 43 | 19 tooltips, 13 combinaciones distintas, 0 fallos |
| Báculos de madera | 0,5 | Mismas maderas que arcos | 14 tooltips crafteados (9 combinaciones), 0 fallos |
| Báculos de metal | 0,5 | Acero 15 · Acero fino 23 · Aleación de acero 31 · Xymerald 43 (todo estimado) | Solo báculos de jefes: guerrero + 1 |

Las bases suben de a +8, +8, +12 en metales y de a +8, +8, +8, +12 en maderas.

El tipo de arma no cambia el (+X). Arco corto, largo, compuesto y de proyección dan lo mismo con
igual material, calidad y rareza. El rango de daño (por ejemplo 79–99) depende del modelo y no del
material.

En la página la fórmula se muestra como `material + calidad + rareza` en todas las pestañas, sin
el factor. Lo decidió el usuario. En arcos y báculos la suma de las cifras de arriba no da
directamente el valor de la tabla.

## Lo que falta confirmar

Las celdas sin ningún tooltip real se ven en gris, en itálica y con asterisco
(`estimatedQualities` por familia y `estimated` por material).

| Pendiente | Qué dato lo resuelve |
|---|---|
| Columna Común de arcos y báculos | Cualquier arco o báculo Común |
| Base de Madera reforzada en arcos: 31 o 32 (los dos dan Gran Épica 36) | Reforzada Superior Mágica: da 31 con base 31 y 32 con base 32 |
| Báculos de Madera reforzada | Cualquier tooltip de ese material |
| Báculos de metal: toda la tabla. Bases = guerrero + 1, sacadas de báculos de jefes | Cualquier báculo de metal crafteado (no de jefe). Acero fino Maestre Mágica: da 18 con base 22 y 19 con base 23 |
| Aliento desintegrador de Thorkul (Acero fino Maestre Épica) da 21, la fórmula da 20 | Otro báculo Acero fino Maestre que no sea especial. Por ahora se toma como arma especial (ítem nivel 72, doble tipo de daño) |
| Madera blanda (arco Maestre Mágica 16) | No está en el orden de materiales. Su base sería 5 o 6 |

## Crítico (no está en la página)

Para arcos, coincide en los 19 tooltips:

```
crítico = 0,8 × crítico del material + bonus de calidad
```

| Material | Crítico del material | ×0,8 |
|---|---:|---:|
| Madera fina | 0 | 0 |
| Madera endurecida | 10 | 8 |
| Madera endurecida fina | 20 | 16 |
| Madera reforzada | 30 | 24 |
| Lámina de Xymerald | 50 | 40 |

Calidad: Común ? · Mejorado +4 · Superior +4 · Gran +8 · Maestre +10. La rareza no influye.
Madera blanda tiene crítico 0.

Para báculos no cierra. Los tooltips dan Madera endurecida Mejorado 8, Madera endurecida fina
Superior 12 y Maestre 16, Acero fino Superior 12 y Lámina de Xymerald Gran 30. Con
`0,5 × crítico del material`, la calidad tendría que sumar +3 / +2 / +5 / +6, una forma rara.
Faltan datos. Para armas de guerrero no hay tooltips todavía.

Solo cuenta la primera línea de crítico del tooltip. Las demás (+30, +21, +18…) son bonus
extra del arma.

## Tabla de materiales vieja

Circula una tabla con crítico, bono de daño, durabilidad y peso por material (Hierro → Xymerald,
maderas y telas). Contra los tooltips actuales:

- **Probabilidad de crítico**: es la que se usa arriba.
- **Bono de daño** (+5 / +15 / +22 / +32): no coincide con el (+X) de ninguna familia. La
  distancia entre materiales también es otra (+10, +7, +10 contra +8, +8, +12). Parece de una
  versión vieja del juego.
- **Multiplicador de peso**: no aplica. Todos los arcos de los tooltips pesan 8 kg, sea cual sea el
  material.
- **Durabilidad**: depende del modelo. Dentro de un mismo modelo, la calidad suma +8 de Mejorado
  a Superior, nada de Superior a Gran y +8 de Gran a Maestre. Por material sube unos 20–22 por
  escalón, sin seguir el multiplicador de la tabla. No cerrada.

## Cómo agregar datos

1. Anotar del tooltip: material, calidad, rareza y el número de "Daño (+X)".
2. Comparar con `floor(factor × (base + calidad + rareza))`.
3. Si coincide y era una celda estimada, sacarla de `estimatedQualities` o quitar `estimated`
   cuando ya haya datos suficientes.
4. Si no coincide, revisar primero que no sea un arma especial (nombre propio, ítem nivel alto,
   doble tipo de daño) antes de tocar bases o factores.
5. Una familia nueva es otra entrada en `CRAFT_FAMILIES` con su `factor`, ícono y materiales, más
   las traducciones en `src/i18n/en.ts`.

## Evidencia nueva (2026-12-11)

Tooltips de armas de jefes cargados en Armas y armaduras (ver [GUIA-CRAFTEO.md](GUIA-CRAFTEO.md)):

- **Báculos de Acero fino Maestre Épica**: los tres de superjefes (Bengala fulminante, Veneno del rey lich, Aliento
  desintegrador) dan **+21**. Con base 22 la fórmula da 20; con base 23, 21. Ya no es un caso aislado del Thorkul,
  aunque siguen siendo armas de jefe.
- **Báculos de dragón** (Aleación de acero Maestre Épica): **+25**. Con base 30 da 24; con base 31, 25. Apunta a lo
  mismo: en báculos de metal la base sería un punto más alta.
- **Arcos de dragón** (Madera reforzada Maestre Épica): +40. Da igual con base 31 o 32, no resuelve ese pendiente.
- **Armas de jefes de reino** (Superior, sin rareza en el tooltip): +24 en Acero fino y Madera endurecida fina, +20 en
  arcos y +12 en báculos. No coinciden con "Superior" en la fórmula; coincidirían con Acero / Madera endurecida en Gran.
  No se tocó la tabla.

La Tabla de daño no se cambió todavía: falta un báculo de metal que no sea de jefe para confirmar las bases.

## Báculos de madera y de metal (2026-12-16)

En la página, Báculos tiene dos variantes en la misma pestaña: **Madera** y **Metal** (familias `baculo` y
`baculo-metal`). Las filas Mágica de todas las tablas pasaron a verde (como el nombre en el juego).

Capturas en `Regnum/Crafting/Screen baculos` (nombre verde = Mágica, violeta = Épica):

| Material | Calidad | Rareza | (+X) | Fórmula |
|---|---|---|---:|---:|
| Madera endurecida | Mejorado | Mágica | 9 | 9 |
| Madera endurecida | Mejorado | Épica | 11 | 11 |
| Madera endurecida | Superior | Épica | 13 | 13 |
| Madera endurecida | Gran | Mágica | 12 | 12 |
| Madera endurecida | Maestre | Mágica | 15 | 15 |
| Madera endurecida fina | Mejorado | Mágica | 13 | 13 |
| Madera fina | Maestre | Épica | 13 | 13 |

Con esto Madera fina deja de ser estimada. Las capturas 5 (Báculo de las serpientes de hielo, Acero Gran, +10) y 9
(Báculo imperial, +14) tienen el nombre amarillo: el usuario dijo que son ítems especiales que no se usan y se
descartan. Sigue sin haber ningún báculo de metal crafteado.
