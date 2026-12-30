# Armadura: cómo se calcula y qué no romper

Cómo la app calcula la protección, las resistencias y el daño que entra, qué partes cuentan para
el daño y cuáles son solo para mostrar, y las trampas que ya nos costaron un bug. Leelo antes de
hacer una sección nueva que use armaduras: Build, comparadores, rankings o lo que venga.

La fórmula base está en `Formulas.md`. Esto es cómo la implementamos.

## Dónde vive cada cosa

| Qué | Archivo |
|---|---|
| Protección por pieza y total, Armadura %, bonus del set, piezas por subclase, pieza vacía | `src/lib/engine/armor.ts` |
| Resistencias y el camino completo del daño (`applyDamageReduction`) | `src/lib/engine/resistance.ts` |
| Bonus "Resistir" de piezas y conjunto a resistencias, y simulación de golpes | `src/lib/engine/simulation.ts` |
| Factores de protección, distribución por pieza, clase de armadura, slots por subclase | `src/lib/engine/constants.ts` |
| Sets precargados (Dragón, Champion, Magnanita, Mercenario) | `src/data/default-armor.ts` |
| Suma de bonus para mostrar (tarjetas, lista, cuadro comparativo) | `getTotalBonuses` en `src/components/armor/ArmorSetTable.tsx` |
| Adaptar un set a una subclase para mostrarlo | `setForSubclass` en `src/components/armor/ArmorSetTable.tsx` |
| Chequeo con el caso de referencia | `scripts/armor-check.mjs` |

## 1. Protección (puntos fijos)

Por pieza y por tipo de daño:

```
protección = (ceil(PBA × distribución × factor) + BCMT) × (1 + Prot. tipo %) × (1 + Armadura %) × clase de armadura
```

| Factor de protección | Valor | | Pieza | Distribución |
|---|---:|---|---|---:|
| Muy Mala | 0,20 | | Pechera | 0,28 |
| Mala | 0,35 | | Casco | 0,24 |
| Normal | 0,50 | | Perneras | 0,20 |
| Buena | 0,65 | | Hombreras | 0,16 |
| Muy Buena | 0,80 | | Guanteletes | 0,12 |
| Excelente* | 0,95 | | Escudo | 0,25 |
| | | | Brazalete | 0,20 |
| | | | Túnica | 0,64 |

\* Excelente (sets de los superjefes) no tiene valor oficial: se supone 0,95, el siguiente escalón de +0,15.

- **Clase de armadura** según la subclase que la lleva: Bárbaro y Caballero 1,40, Tirador 1,35,
  Cazador 1,30, Conjurador y Brujo 1,20.
- **Armadura %** es global: se suma la de todas las piezas, la del conjunto y la de los
  modificadores (`effectiveArmorPct`), y se aplica a **cada** pieza, escudo incluido. Un +5% en la
  pechera sube la protección de todo el set.
- La protección total que muestran las tarjetas (Física, Mágica, Total) es la suma por tipo. Las
  resistencias en % **no** están en esos números.

Ejemplo: pechera Élite, cortante Muy Buena, Caballero, con Armadura +5% en el set:
`(ceil(226 × 0,28 × 0,80) + 8) × 1,05 × 1,40 = (51 + 8) × 1,47 = 86,73`.

## 2. Resistencias (porcentaje)

Hay dos capas que se **multiplican**, no se suman:

```
resistencia total de un tipo = 100 − (100 − general) × (100 − del tipo) / 100
```

- **General**: Resistir físico (cortante, punzante, aplastante) o Resistir mágico (fuego, hielo,
  eléctrico). Viene de bonus de piezas, del conjunto y de modificadores.
- **Del tipo**: Resistir cortante, punzante, etc. Viene de bonus de piezas, del conjunto, de
  modificadores y de las **mejoras de armadura** (Resistir +1% / +2% por pieza).

Ejemplo: Dragón de Caballero con 10% de mejoras cortantes: el conjunto da Resistir físico +15%, así
que `100 − 85 × 90 / 100 = 23,5%`, y no 25%.

### Las mejoras se cuentan en un solo lugar

`typeResistancePct` (`resistance.ts`) recorre `piece.upgrades` de cada pieza y las suma a la
resistencia de su tipo. Es lo único que las cuenta para el daño.

- **No** las agregues a `typeResistance` ni a `allArmorBonuses`: se contarían dos veces.
- Para **mostrarlas**, `getTotalBonuses` las suma al "Resistir" del tipo con `UPGRADE_BONUS_TYPE`.
  Esa suma no entra en ningún cálculo de daño.
- Si alguien dice que "las mejoras no cuentan", mirá `typeResistancePct` antes de tocar el motor.
  Un review automático ya lo afirmó mal una vez (2026-12-16).

## 3. Camino del daño (`applyDamageReduction`)

Para cada tipo del golpe, en este orden:

1. **Influencia de la protección**: cada tipo usa la parte de la protección proporcional a cuánto
   pesa en el golpe. Un golpe de un solo tipo usa el 100%.
2. **Resta la protección** de ese tipo.
3. **Resistencia general** (física o mágica) sobre lo que queda.
4. **Resistencia del tipo**, mejoras incluidas, sobre lo que queda.
5. **Piso mínimo**: entre 4% y 8% del daño de ese tipo, al azar en cada golpe.
6. **Daño especial** (gemas y muescas): solo lo reduce el factor de protección promedio, no la
   protección ni las resistencias.
7. Suma, **barrera mágica**, **reducción melee/rango** y redondeo hacia arriba.

Consecuencia práctica: la protección resta un monto fijo y la resistencia un porcentaje. Un set con
más protección gana contra golpes chicos, y uno con más resistencia gana contra golpes grandes.
No se puede decir qué set "es mejor" sin decir contra qué golpe.

Para un número estable fuera de la simulación (fichas, umbrales) están `pureHitPassThrough` y
`minimumOnlyThreshold`: golpe de un tipo, sin barrera ni melee/rango, con el piso fijo en 4%.

## 4. Piezas por subclase y piezas vacías

- **`filterArmorForSubclase`** saca las piezas que la subclase no usa: el escudo en Bárbaro, por
  ejemplo. Todo lo que calcule o muestre algo de un set con subclase tiene que filtrar igual:
  protección, simulación y suma de bonus.
- **`/armadura` separa los sets por subclase** (`ArmorSetsBySubclass`). Un set sin subclase (Dragón, Mercenario) aparece
  en las dos de su clase; `setForSubclass` lo adapta a cada una. Cada grupo usa su
  clase de armadura, no la del personaje, también al comparar. Es solo para mostrar: al editar o duplicar va el original.
  Cómo está armada la página: [LISTAS.md](LISTAS.md).
- **Pieza vacía** (`isEmptyArmorPiece`): sin PBA ni BCMT, sin bonus ni mejoras. Cuenta como que el
  set **no la trae**.
  - El formulario de `/armadura` arma todos los slots de la clase y antes guardaba los que quedaban
    vacíos. Así un Dragón editado quedaba con un escudo de protección 0. Ahora no los guarda, pero
    los sets viejos pueden tenerlos en el `localStorage` de cada usuario: no hay migración.
  - Por eso, cualquier código que pregunte "¿el set trae esta pieza?" usa
    `isEmptyArmorPiece(set.pieces[slot])`, nunca `!set.pieces[slot]`.
- **Piezas que el set no trae pero la subclase usa**: el escudo del Caballero en Dragón, el
  brazalete del mago en Dragón de Mago.
  - **Comparador:** las completa con la pieza del panel "Tu escudo" / "Tu brazalete" y lo marca con
    "+ tu escudo" en la tarjeta.
  - **Build:** al precargar un set así, conserva el escudo o brazalete que ya tenías.
  - Sin esto la comparación no es pareja: el escudo tiene 0,25 de distribución contra 1,00 del
    resto del set, así que sin él se pierde una quinta parte de la protección.

## 5. Caso de referencia: Élite vs Dragón (Caballero)

Calculado con el motor real (`node scripts/armor-check.mjs` lo vuelve a calcular y avisa si cambia).

- **Élite**: pechera 226/8, casco 230/10, perneras 230/7, hombreras 230/8, guanteletes 230/11 y
  escudo 230/8.
  - Bonus que pesan en el daño: Armadura +5% (pechera), Res. mágico +2% (casco), Res. aplastante +2%
    (guanteletes).
  - Mejoras: punzante +2 en cuatro piezas y cortante +2 en las hombreras.
  - Sin bonus de conjunto.
- **Dragón de Guerrero**: 5 piezas 220/9 Normal, dos mejoras por pieza (punzante +2 y cortante +2),
  bonus de conjunto de Caballero (Vida +150, Resistir físico +15%, Constitución +7) y **el mismo
  escudo** que la Élite.

| | Élite | Dragón |
|---|---:|---:|
| Protección física / mágica | 885 / 861 | 805 / 827 |
| Resistencia cortante | 2% | 23,5% |
| Resistencia punzante | 8% | 23,5% |
| Resistencia aplastante | 2% | 15% |
| Golpe cortante de 500 | 184 | 184 |
| Golpe cortante de 1000 | 674 | 566 |
| Golpe punzante de 1000 | 624 | 548 |
| Golpe aplastante de 1000 | 736 | 629 |

Paso a paso, cortante 1000 contra el Dragón: protección cortante 260,4, entonces
`(1000 − 260,4) × (1 − 0,235) = 565,8 → 566`. Contra la Élite: `(1000 − 313,11) × 0,98 = 673,2 → 674`.

El Dragón pasa adelante desde golpes de unos 550 cortantes o punzantes, y desde 300 aplastantes.
Con golpes chicos empatan o gana la Élite por su mayor protección. La curva completa por tamaño de
golpe está en la comparación publicada el 2026-12-16.

## Antes de sumar una sección que use armaduras

- [ ] ¿El daño sale de `applyDamageReduction` o `simulateHits`, y no de una cuenta propia?
- [ ] ¿Las mejoras se cuentan una sola vez (solo `typeResistancePct`)?
- [ ] ¿Filtrás las piezas por subclase (`filterArmorForSubclase`) en todo lo que calculás o mostrás?
- [ ] ¿Usás `isEmptyArmorPiece` para saber si el set trae una pieza?
- [ ] ¿Un escudo o brazalete que el set no trae se completa o se conserva, como en el comparador y el Build?
- [ ] ¿Lo que mostrás (bonus, Resistir) coincide con lo que calculás? Si una suma es solo para
      mostrar, que el nombre o un comentario lo diga.
- [ ] ¿Comparás sets contra el mismo golpe? La protección total sola no dice cuál recibe menos.
- [ ] `node scripts/armor-check.mjs` sigue dando OK. Si cambiaste una fórmula a propósito,
      actualizá `ESPERADO` en el script y la tabla de arriba.

## Historial

- **2026-12-16**, commit `1a284e4`:
  - **El bug:** el comparador comparaba el Dragón sin escudo, porque el formulario guardaba un escudo
    vacío. La Élite parecía mejor (3760 contra 3972 de daño recibido en 10 golpes).
  - **El arreglo:** las piezas vacías cuentan como ausentes en el comparador y el Build, y el
    formulario ya no las guarda.
  - **Además:** las mejoras se muestran en los Resistir de tarjetas, lista y cuadro, y la suma de
    bonus filtra por subclase.
