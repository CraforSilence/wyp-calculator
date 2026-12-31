# Escenario de poderes en la Simulación

Cómo la Simulación del Build aplica los poderes del Entrenador al golpe y a la armadura: de dónde salen los
poderes, en qué grupo cuenta cada efecto, en qué paso de la fórmula entra y qué queda afuera. Leelo antes
de tocar `src/lib/powers.ts`, de sumar un efecto nuevo o de usar los poderes en otra sección.

La fórmula de daño está en `Formulas.md` y la de armadura en [ARMADURA.md](ARMADURA.md). La idea original y
el caso que validó el paso 1b (Martillo de Cthulu) están en [PODERES-EN-EL-DANO.md](PODERES-EN-EL-DANO.md).

## Dónde vive cada cosa

| Qué | Archivo |
|---|---|
| Tipos de los modificadores (`AttackerMods`, `DefenderMods`) | `src/types/powers.ts` |
| Traducción de efectos, filtro de emulables, grupos y suma de modificadores | `src/lib/powers.ts` |
| Poderes en el daño del arma (pasos 1a, 1b, 3b, atributos, crítico, velocidad) | `calcWeaponDamage` y `calcDualDamage` en `src/lib/engine/damage.ts` |
| Armadura % negativa (los debuffs de protección) | `src/lib/engine/armor.ts` |
| Daño del arma con modificadores (duales y flechas incluidas) | `calcWith(mods)` en `src/hooks/useBuildDamage.ts` |
| Panel del Escenario: grupos, buscador, niveles, guardado | `src/components/build/SimEscenario.tsx` |
| Las dos simulaciones, con y sin poderes | `src/components/build/SimOfensiva.tsx` y `SimDefensiva.tsx` |
| Lo común a las dos: panel "Tu combate", puntos opcionales, comparación | `src/components/build/SimShared.tsx` |
| Guardar y comparar simulaciones | `SimComparar.tsx`, `src/lib/simCompare.ts` y `src/hooks/useSavedSims.ts` |
| Datos de los poderes (efectos por nivel, tipo, alcance, área) | `src/data/trainer/` (los mismos del Entrenador) |

## 1. De poder a modificador

Cada efecto del Entrenador es `{ kind: buff | debuff | dano | contra, label, value }`, con `label` del
vocabulario `EF` y `value` por nivel (`["+15", "+20", ...]`) o `true`.

- `EF_KEY` reconoce el efecto por el **texto en español** de la etiqueta, no por identidad del objeto
  (los datos crean copias, y por identidad los grupos quedaban vacíos).
- `EF_MAP` dice a qué modificador va cada efecto. **Plano o %** se decide por el texto del valor: "+75" es
  plano y "+15%" es %. "+20/25%" usa el primer número.
- Los efectos `dano` (el daño propio del poder) y los de valor `true` no se traducen.
- `buff` actúa sobre el que lo tiene (`side: self`); `debuff`, sobre el otro (`side: target`).
- Cada efecto queda como **ataque** (lo que cambia el golpe) o **defensa** (lo que cambia la armadura).

| Efecto (EF) | Modificador | Lado |
|---|---|---|
| Daño cortante / aplastante / punzante +X | `typeFlat` (paso 1a) | ataque |
| Daño cortante / aplastante / punzante +X% | `typePct` (paso 1b) | ataque |
| Fuerza / Destreza / Inteligencia +X | `attrFlat` | ataque |
| Fuerza / Destreza / Inteligencia +X% | `attrPct` | ataque |
| Atributo principal de la clase % | `classAttrPct` | ataque |
| Bonus de daño del arma % | `weaponDmgPct` (paso 3b, **estimado**) | ataque |
| Chance de crítico %, chance de crítico del enemigo % | `critPct` | ataque |
| Daño crítico % | `critDmgPct` | ataque |
| Velocidad de ataque % | `attackSpeedPct` | ataque |
| Protección % | `protPct` (se suma a la Armadura %) | defensa |
| Resistencia física / mágica / al daño % | `resFisico`, `resMagico` (la de daño va a las dos) | defensa |
| Resistencia cortante / aplastante / punzante % | `resTipo` | defensa |
| Daño a distancia recibido % | `rangedTakenPct` | defensa |

## 2. Qué poderes aparecen

`POWER_ENTRIES` junta los poderes de las seis subclases **una sola vez** (clave `disciplina/poder`: las
disciplinas de clase se repiten en las dos subclases) y deja solo los **emulables** (`EMULABLE_EF`): 156 de 290.

- **Entran**: daño, atributos, crítico, velocidad de ataque, protección, resistencias y barreras.
- **Quedan afuera**: curaciones, robo de vida, daño puro o en el tiempo (Flecha etérea), rematar
  (Degollador), control, movimiento, evasión, maná, mascotas e invocaciones.
- Algunos emulables **todavía no se aplican** (daño de ataque general, daño elemental y de hechizos,
  barrera). El panel los muestra abajo de cada grupo, bajo "todavía no se aplican en la simulación".

Para sumar un efecto: agregarlo a `EMULABLE_EF` (para que aparezca) y a `EF_MAP` (para que cuente). Si va
a un modificador nuevo, sumarlo también en `src/types/powers.ts`, en `addEffect` y en el motor.

## 3. Los cinco grupos

`scenarioEntries(grupo, miSubclase, subclaseEnemiga)`:

| Grupo | Qué poderes muestra |
|---|---|
| Tus poderes | Toda tu subclase, los de la clase incluidos |
| Buffs de aliados | Otras subclases: no pasivos, que llegan a un compañero (aura, alcance o área) y con algún buff |
| Debuffs de aliados | Otras subclases con algún debuff (los tuyos ya están en "Tus poderes") |
| Poderes del enemigo | Toda la subclase enemiga |
| Aliados del enemigo | Las que no son la enemiga: buffs que llegan a un compañero, o debuffs |

Qué efecto de cada poder **cuenta** depende de la pestaña (`GROUP_EFFECTS`):

| Grupo | Ofensiva (tu golpe contra su armadura) | Defensiva (su golpe contra tu armadura) |
|---|---|---|
| Tus poderes | tu ataque + debuffs a su defensa | tu defensa + debuffs a su ataque |
| Buffs de aliados | tu ataque | tu defensa |
| Debuffs de aliados | debuffs a su defensa | debuffs a su ataque |
| Poderes del enemigo / sus aliados | su defensa + debuffs a tu ataque | su ataque + debuffs a tu defensa |

En los grupos de aliados, un buff solo cuenta si el poder **llega a otro** (no pasivo y con alcance, área o
aura). Berserk o Coloso, que son para uno mismo, no te los puede dar un compañero.

`scenarioMods(activos, pestaña)` suma los efectos al nivel elegido. Los de ataque van siempre al que
ataca y los de defensa al que defiende, así la misma función sirve para las dos pestañas.

## 4. Dónde entra cada modificador en el daño

En `calcWeaponDamage(arma, personaje, joyería, flechas?, mods?)`, siguiendo los pasos de `Formulas.md`:

1. **Paso 1a** (`typeFlat`): se suma solo a los tipos que el arma **ya tiene**. Un "Daño cortante +75" no
   le agrega daño cortante a un martillo.
2. **Paso 1b** (`typePct`): multiplica el daño del tipo por `max(0, 1 + %/100)` y también **infla la parte
   de ese tipo en el bonus de atributo** (máximo del tipo con el % / total máximo sin el %). Es lo que hace
   el juego: repartirlo para que sume 1 no coincide con el caso del Martillo de Cthulu.
3. **Atributos**: el % del atributo principal = Atributo de Clase + `classAttrPct` + `attrPct` del
   atributo; los planos (`attrFlat`) se suman después del %.
4. **Paso 3b** (`weaponDmgPct`): se suma al "Bonus de daño %" de la joyería: `max(0, 1 + (joya + poder)/100)`.
5. **Crítico**: `critPct` multiplica el crítico base igual que el del arma, con tope en −100%.
   `critDmgPct` se suma al daño crítico.
6. **Velocidad**: `attackSpeedPct` con tope en −90%; aparece como "poderes" en el desglose.

El daño especial (muescas y joyería) sigue afuera del desglose, como siempre.

## 5. Dónde entra en la armadura

`applyDefenderMods(set, mods)` devuelve una copia del set:

- **Protección %** se suma a la Armadura % del set. Puede quedar negativa: la protección se multiplica por
  `max(0, 1 + Armadura%/100)`, así que baja hasta 0 y nunca da protección negativa.
- **Resistencias** generales y por tipo se suman. Si el neto queda negativo **no suma daño**: el motor solo
  aplica resistencias positivas.
- **Daño a distancia recibido** se resta de la reducción a distancia del set.

## 6. La comparación

Cada pestaña corre la simulación **dos veces con la misma semilla** (`seededRng`): sin poderes y con los
prendidos. Los golpes sorteados son los mismos, así la diferencia es solo de los poderes. Si un poder cambia
la chance de crítico, puede cambiar qué golpes salen críticos (el texto del panel lo avisa).

En la defensiva, que el enemigo pegue **menos** se muestra como mejora.

## 7. Estado guardado

- `regnum-sim-escenario-v2`: Escenario de la ofensiva. `regnum-sim-escenario-def`: el de la defensiva.
- `regnum-sim-guardadas`: simulaciones guardadas, hasta 6 por pregunta, con el Build completo para poder volver (`RESTORE_KEYS`: si el cálculo usa una clave nueva, sumarla ahí). Lo que se guarda por id (set propio, arma enemiga) lo resuelve `src/lib/simRestore.ts`. `regnum-sim-referencia`: contra cuál se comparan.
- Todo arranca **apagado y en nivel 5**, independiente del Entrenador (pedido del usuario).
- El contador de cada grupo y el resumen solo cuentan los poderes que **cambian algo** con el arma que
  ataca (tipos de daño y atributo principal). Los demás se marcan "(no se aplica)".

## Trampas conocidas

- **No compares etiquetas por identidad**: siempre por `label.es` con `EF_KEY`.
- **Un poder puede tener efectos en los dos lados.** Ataque fatal sube tu golpe y además baja la defensa
  del otro: por eso "Tus poderes" cuenta también tus debuffs, y "Debuffs de aliados" excluye tu subclase
  (si no, aparecía dos veces).
- **Los debuffs se apilan**: por eso los topes (tipo ≥ 0, Bonus de daño ≥ 0, crítico ≥ −100%,
  velocidad ≥ −90%, protección ≥ 0). Sin ellos daban daños negativos.
- **Armadura % negativa escrita a mano** también se aplica ahora (antes se ignoraba).

## Cómo se verificó

- Un arma sintética contra cuentas a mano, 15 casos: pasos 1a, 1b y 3b, atributos, crítico, velocidad,
  protección positiva y negativa, resistencias, los lados de cada efecto y debuffs apilados.
- Las dos pestañas en el navegador, sin errores de consola. Ejemplo: Berserk + Ataque fatal dan +79–80% en
  la ofensiva.
- `npx tsc --noEmit` y `npm run check:armor` en verde.

Ese chequeo de 15 casos se corrió con un script suelto y no quedó en el repo. Si se toca la fórmula, conviene
pasarlo a `scripts/` como `check:armor`.

## Pendiente

- **Golpe con habilidad** en la simulación (Impacto vigoroso, Cruz del Sur, Tiro al blanco...).
- **Barrera mágica** y los demás emulables que todavía no se aplican.
- **Medir en el juego** el "Bonus de daño del arma %" (paso 3b): hoy es estimado.
- **Validar el paso 1b** con el tooltip del Martillo de Cthulu (no quedó guardado).
