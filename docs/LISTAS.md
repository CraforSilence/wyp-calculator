# Páginas de lista: Armas, Joyería y Armaduras

Cómo están armadas `/armas`, `/joyeria` y `/armadura`, y qué reusar si otra página necesita tarjetas y lista.

## Piezas compartidas

| Qué | Archivo |
|---|---|
| Vista elegida, recordada en el navegador | `src/hooks/useListView.ts` |
| Botones Tarjetas / Lista | `src/components/ui/ViewToggle.tsx` |
| Botones de cada tarjeta (compartir, duplicar, editar, restaurar, ocultar o eliminar) | `src/components/ui/CardActions.tsx` |

```tsx
const { view, changeView } = useListView('regnum-jewelry-view');
<ViewToggle view={view} onChange={changeView} />
```

- **Tarjetas es la vista principal.** Lo guardado solo cambia algo si dice `list`.
- Claves en uso: `regnum-weapons-view`, `regnum-jewelry-view` y `regnum-armor-view`. No renombrarlas: se pierde lo que eligió cada usuario.
- La tabla va dentro de un recuadro; las tarjetas ya traen el suyo.
- **En celular** las tarjetas van compactas: `CardActions` deja "Ver detalle" y un "⋯" con el resto. Las listas muestran lo
  justo para entrar sin deslizar, y tocar el nombre abre la ficha (en Joyería, que no tiene, los bonus van debajo del nombre).
- Joyería y Armaduras no tienen "Mostrar más": las joyas y los sets propios tienen un tope de 50. `/armas` sí (`useShowMore`): de a 20 en
  tarjetas y de a 60 en lista.

## Armas

`WeaponsByClass` separa por clase y tipo, y dibuja cada grupo con `WeaponCard` o `WeaponTable`. Se usa igual en "Mis armas" y en
"Armas base".

## Joyería

`JewelryBySlot` separa en **Amuletos** y **Anillos** y dibuja cada grupo con `JewelryCards` o `JewelryTable`, que reciben
las mismas props. Se usa igual en "Mis joyas" y en "Joyas base". Un grupo vacío no se muestra.

**Categorías** (Warmaster, Épicos, Halloween, Fuerte, Momo, Aquantis, Supremus): salen del `id` con `jewelCategory()`
(`src/data/craft-jewelry.ts`), así que editar una precargada no la cambia. Las propias no tienen. El filtro está en
"Joyas base" y solo muestra las categorías con joyas visibles. Un origen nuevo en `JEWEL_SOURCES` lleva su `category`.

`JewelryIcon` es la miniatura de las dos vistas. Solo carga imágenes de `/joyeria/`; con cualquier otra usa el ícono genérico.

## Armaduras

`ArmorSetsBySubclass` separa por subclase y dibuja cada grupo con `ArmorSetCards` o `ArmorSetTable`. Los filtros son las
seis subclases, sin pasar por la clase (`SubclassFilter`, el mismo de Comparar armaduras y de los sets de Crafteo).

- **Un set sin subclase** (Dragón, Mercenario) aparece en las dos de su clase (`setFitsSubclass`). Por eso cada grupo
  dice 7 y el total es 36: el total cuenta cada set una vez.
- **Cada grupo usa lo de su subclase**, no lo del personaje: clase de armadura, piezas y bonus de conjunto.
- **`setForSubclass` es solo para mostrar.** Editar, duplicar y compartir usan el set original. Si se guarda el
  adaptado, el set queda atado a una subclase y pierde piezas.
- **Lo marcado para comparar se guarda por set y subclase** (`setKey`, `id|subclase`), no por `id`. Así se puede comparar
  el Dragón de Cazador con el de Tirador. Al ocultar o eliminar un set se desmarcan todas sus versiones.
- **La búsqueda usa la subclase del grupo**: "tirador" encuentra también el Dragón, pero solo en Tirador.

El cálculo está en [ARMADURA.md](ARMADURA.md).

## Pruebas

- `e2e/celular.spec.ts`: las tres listas a 360px, acciones detrás de "⋯" y vista recordada en Armas.
- `e2e/joyeria.spec.ts`: vista principal, grupos, vista recordada, compartir, duplicar y filtro por categoría.
- `e2e/search-filters.spec.ts`: búsqueda, filtros por subclase, sets de toda la clase y clase de armadura al comparar.
