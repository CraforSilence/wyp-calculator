# Ítems precargados

Armas, sets de armadura y joyas que vienen cargados de fábrica. El usuario puede ocultarlos, editarlos (se guarda como
override en el navegador) o duplicarlos como propios, pero no borrarlos.

| Tipo | Datos | Página |
|---|---|---|
| Armas | `src/data/default-weapons.ts` | `/armas` |
| Sets de armadura | `src/data/default-armor.ts` (el catálogo se arma desde ahí) | `/armadura` |
| Joyas | `src/data/default-jewelry.ts` | `/joyeria` |

## Reglas al cargar ítems nuevos

- **Se queda la última carga**: si un ítem nuevo duplica uno precargado anterior, el anterior se borra. Así pasó con
  Martillo de Magnas, Lanza de Magnas y Lanza de Magnas + fuego + eléctrico (2026-12-11).
- **No cambiar el `id`** de un ítem que se actualiza: lo usan los comparativos y las listas de ocultos. El Build guarda
  su propia copia del arma, así que borrar una precargada no rompe builds guardados.
- **Daño del tooltip una sola vez**: en joyas, el "Daño: 25" de arriba y el "Daño cortante +25" de abajo son el mismo
  bonus.
- Los nombres de los precargados son datos del juego y no pasan por la traducción.

## Armas

- **Magnanita** (27): el nombre lleva el nivel, "(Nv 45)" para las Artesano y "(Nv 55)" para las Arcanas. El
  **crítico va en 82% en todas** por indicación del usuario; el valor del tooltip queda en las notas.
- **Rareza `Artesano`**: armas crafteadas; como las Arcanas, solo traen crítico y 2 muescas (`RAREZA_SLOTS`).
- **`subclase`** (opcional): solo si el tooltip pide una subclase puntual ("Requiere Bárbaro"). Sin definir, el arma
  sirve para las dos subclases de su clase. El filtro de `/armas` y el Build la respetan; la subclase **no se deduce del
  tipo de arma** (Caballero y Bárbaro usan espadas, hachas, lanzas y martillos).
- **Muescas**: `muescas` es el total por tipo y es lo que usa el cálculo. `muescasLista` guarda cada gema en su slot
  para mostrarlas y editarlas por separado (dos gemas de Fuego son dos filas). `src/lib/muescas.ts`:
  - `muescaSlots(w)`: lista por slot; si no coincide con el total (arma vieja, código editado), manda el total.
  - `sumMuescas()` / `cleanMuescas()`: lo que se guarda desde los formularios.
- La prueba e2e del Build (`e2e/build-flow.spec.ts`) usa "Martillo ancestral de Magnanita (Nv 55)". Si se cambia esa
  arma o el motor, hay que actualizar sus números (se sacan corriendo el test).

## Sets de armadura

- **Mercenario** (Guerrero, Arquero y Mago): va por clase, sin `subclase`. Familia `mercenario`: 2 mejoras por pieza;
  en mago, túnica 4, sombrero y guantes 3 (`ARMOR_UPGRADES_POR_FAMILIA`, con `magoPorSlot`). Las protecciones cambian
  por pieza.
- `rareza: 'Artesano'` en los sets de bonus fijos (no se editan en el Build).

## Joyas

- **Warmaster** (18): 3 anillos y 3 amuletos por reino; el reino va en las notas (sale del color del recuadro de la
  captura). Cada una tiene `icon` (`public/joyeria/warmaster-XX.webp`, recortado de la captura). Solo se muestran
  íconos de `/joyeria/`: un código compartido no puede cargar imágenes externas.
- **Superjefes, Vare Eidahan, Aquantis, Rey Momo, Supremus y mercader** (25, 2026-12-31): datos y receta en
  `src/data/craft-jewelry.ts`. De ahí salen las precargadas (`SOURCE_JEWELRY`) y la pestaña Joyería de Crafteo: se
  corrige en un solo lugar.
  - Los nombres de superjefes, Momo y Supremus son los del cliente ("Anillo de acometida poderosa"), no los de la web.
  - **Falta confirmar** un material de Vare Eidahan que la captura corta: "Esencia Nigromántica de…". El otro, "Lingote de
    aleación especial", lo confirmó el usuario (2026-12-31). El "Corazón de Aquantis Sob…" se completó con el Ojo de la misma receta.
  - El bonus Concentración es `CONC` (como en el personaje); `CON` es Constitución.

## Bonus que se muestran pero no entran en el cálculo

| Bonus | Dónde |
|---|---|
| Regeneración de Salud % (`regeneracionSalud`) | Armadura (bonus del set de Mercenario) |
| Bonus de curación % (`bonusCuracion`) | Joyería |
| Duración de poder % (`duracionPoder`) | Joyería |
| Concentración (`CONC`), Maná | Joyería |
| Velocidad de movimiento | Armadura |
