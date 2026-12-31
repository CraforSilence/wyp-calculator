---
paths:
  - "src/data/**"
  - "src/types/**"
  - "src/lib/share.ts"
  - "src/hooks/**"
---

# Datos precargados, guardados y compartidos
- Todo vive en el navegador de cada usuario: **no hay forma de arreglar sus datos después**. Un campo nuevo tiene que aceptar lo guardado sin él (`migrate` de `useLocalStorage`).
- No renombrar claves de `localStorage`, prefijos `WYP-…:` ni valores guardados sin tilde (`'Dano critico %'`): rompen builds y códigos ya compartidos.
- No cambiar el `id` de un ítem precargado. Antes de cargar ítems, leer `docs/PRECARGADOS.md`.
- Un código compartido viene de afuera: se valida todo antes de importarlo, y no puede cargar imágenes externas. Los bonus de un tipo desconocido se
  descartan (`dropUnknownBonuses` en `share.ts`).
- Datos de crafteo: `docs/CRAFTEO.md` y `docs/GUIA-CRAFTEO.md` dicen qué está confirmado.
