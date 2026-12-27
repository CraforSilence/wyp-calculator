---
name: terminar
description: Prueba, hace el commit y sube a `dev` de GitHub una tarea terminada. Usar siempre, enseguida, al completar una función, arreglo o cambio de documentación, antes de decir que está listo, y cuando el usuario pida subir o commitear.
---

# Terminar una tarea

Apenas una función está terminada y probada, se sube a `dev`, sin pedir permiso y antes de empezar otra cosa. Solo se pide permiso si no se pudo probar.

1. **Revisar** `git status` y `git diff`: que esté solo lo de esta tarea, sin claves ni archivos de prueba.
2. **Probar el cambio.** Si cambió el Build, el motor o los filtros, correr `npm run test:e2e` (primera vez: `npx playwright install chromium`). Mirar la pantalla en español y en inglés.
3. **Actualizar los documentos** que el cambio dejó viejos: `CLAUDE.md`, las rules o `docs/`.
4. **Subir:**
   ```
   node .claude/hooks/subir.mjs terminar -m "mensaje" --probado "qué se probó y qué dio"
   ```
   Corre las pruebas, hace un commit con todo lo pendiente y lo sube con la cuenta `CraforSilence`. Si algo falla, no sube.
   Las líneas de autoría van en otro `-m`.
5. **Contarle al usuario** qué se subió, a qué rama y qué se probó.

**Mensaje.** `feat:`, `fix:`, `style:`, `chore:` o `docs:`, en español.

## Pruebas automáticas
- Tipos: `npx next typegen && npx tsc --noEmit` (el primero genera los tipos de las rutas)
- Cálculo de armadura: `npm run check:armor`
- Build: `npm run build`

Están en `.claude/subir.json`. Para correrlas sin subir: `node .claude/hooks/subir.mjs probar`.
Son básicas: no alcanzan para decir que la función anda. Por eso `--probado` es obligatorio, y tiene que ser verdad.

## Si algo no sale
- **Fallan las pruebas:** arreglar la causa. No aflojar la prueba ni sacarla de `subir.json`.
- **No se puede probar** (falta un programa, una clave, un dispositivo): decir qué falta y repetir con `--sin-probar`. El hook le pide permiso al usuario.
- **Había cambios de antes:** preguntar si van. Si van, `--incluir-previos`.
- **GitHub tiene commits nuevos:** `git pull --rebase` y repetir. Nunca forzar.
- **La tarea quedó a medias:** no subir. Decir qué falta.

## Ramas
`dev` es para trabajar y probar; `master`, producción. Se trabaja en `dev`, o en una rama que sale de ahí.
- Todo termina en `dev`. Desde otra rama, el script le une lo nuevo de `dev`, vuelve a probar y sube las dos. Si chocan, no sube: resolver y repetir.
- El script nunca sube a `master`: si se está ahí, pasa los cambios a `dev`.
- Pasar `dev` a `master` es por PR (`gh pr create --base master --head dev`) y **solo cuando el usuario lo pide**.
