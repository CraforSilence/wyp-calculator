---
paths:
  - "src/app/**"
  - "src/components/**"
  - "src/i18n/**"
---

# Pantallas
- Todo texto visible pasa por `t('texto en español')`, y su traducción va en `src/i18n/en.ts` en el mismo cambio. Para resaltar partes, `rich()`.
- Los nombres de armas y sets precargados no se traducen.
- Los íconos de equipo salen de `scripts/build-icons.mjs`: se edita el script, no el SVG. Se ven juntos en `/iconos`.
- La CSP solo permite recursos propios: una imagen o un pedido externo falla. Lo de afuera pasa por una ruta de `src/app/api/`.
- `/guerra` lee el HTML de la página oficial. Si `parseWarStatus` tira error, lo más probable es que la oficial haya cambiado.
- Leer el navegador (`localStorage`, idioma) recién después de montar, para que coincida con lo que manda el servidor.
- Next.js es una versión nueva: ante la duda, `node_modules/next/dist/docs/`.
- Una página con tarjetas y lista usa `useListView` y `ViewToggle`. Antes de tocar `/joyeria` o `/armadura`, leer `docs/LISTAS.md`.
- Para elegir o filtrar por subclase, `SubclassFilter` (o `SubclassCards` en Personaje): las seis directo, sin pasar por la clase. La clase sale de `claseDe()`. Las armas sí se filtran por clase.
- Cada parte de un paso del Build va en un `GuideStep`: número, qué hacer en una o dos frases y estado (Listo, Falta, Opcional, Se calcula solo).
- El resultado de una simulación guarda con qué se hizo (`regnum-sim-*-meta`): si entra un dato nuevo al cálculo, sumarlo a `signature()` para que avise cuando queda viejo. Si además se compara, va en `partes` de la foto (`src/lib/simCompare.ts`).
- Un bonus se muestra con `bonusName` y `bonusValue` ("Chance de Crítico +15%"); la etiqueta con "%" queda solo para los selectores.
- Borrar algo del usuario ofrece Deshacer (`toast` con acción) o pide confirmación diciendo qué se pierde.
- No apilar filas de botones iguales para navegar. Con dos niveles, el segundo va distinto (índice al costado, con
  `CraftNav`), y en celular es un desplegable.
- Títulos: página 24px (`PageHeader`), sección `text-xl`, grupo `text-lg`, tarjeta o subgrupo `text-base`. Uno de adentro nunca
  es más grande que el que lo contiene.
- El formulario de armas (`WeaponRowsFields`, `weaponRows.ts`) es el mismo en `/armas` y en el Build, y los dos comparadores comparten
  `CompareParts` y `bestFlags`: se corrige en un solo lugar.
- En celular (desde 360px) nada se desliza al costado ni corta nombres: `e2e/celular.spec.ts`. Las acciones secundarias de una
  tarjeta van detrás de "⋯" (`CardActions`).
- `Modal` es un `<dialog>` nativo: queda por encima de toda la página, sin importar el `z-index`. Lo que se abre desde adentro
  (listas, avisos flotantes) se dibuja dentro del `<dialog>`, no en `document.body`: así lo hace `IconSelect`. Un formulario que
  también se usa en una ventana se prueba ahí: `e2e/comparar-editar.spec.ts`.
- Una grilla que en celular es de una columna lleva `grid-cols-1`: sin eso, un contenido ancho la saca de la pantalla.
- Un item del menú puede llevar a una parte de otra página (`/crafteo/materiales#mapa`): `Navbar` lo marca según el "#". Quien
  cambie el "#" a mano tiene que avisar con el evento `hashchange`, como `useCraftPlace`.
- Una página nueva lleva su `layout.tsx` con título y descripción.
