@AGENTS.md

# WypForge - Project Rules

Nombre de la app: **WypForge** (antes "W&P Calculator"). El repo de GitHub conserva el nombre
viejo (`wyp-calculator`); el proyecto de Vercel ya se llama `wypforge`.

## Deploy workflow

El proyecto tiene el hosting en Vercel y el código en GitHub en cuentas distintas.
No están vinculados, así que el flujo es **manual**:

1. **Deploy a Vercel**: `npx vercel --prod`, con la carpeta ya vinculada a `wypforge` (ver `docs/DEPLOY.md`)
2. **Commit**: crear commits descriptivos con los cambios
3. **Push a GitHub**: con la skill `terminar`, siempre a `dev` (a `master` se pasa por PR)

- **Vercel**: proyecto `wypforge` en cuenta `danu-projects` (https://wypforge.vercel.app)
- **GitHub**: repo `CraforSilence/wyp-calculator`
- **GitHub auth**: usar `gh auth switch -u CraforSilence` si es necesario
- **Remote**: `https://CraforSilence@github.com/CraforSilence/wyp-calculator.git`

## Git author

Antes de cada commit, verificar que `git config user.name` sea `CraforSilence`.
Si es diferente, corregir con:
```bash
git config user.name "CraforSilence"
git config user.email "CraforSilence@users.noreply.github.com"
```

## Convenciones de commits

- `feat:` nueva funcionalidad
- `fix:` corrección de bug
- `style:` cambios visuales/UI
- `chore:` mantenimiento, assets, config
- `rebrand:` cambios de nombre/identidad

## Ramas
- `dev`: se trabaja y se prueba acá.
- `master`: producción. Recibe `dev` por PR, solo cuando el usuario lo pide.

## Para retomar
Lo que falta y lo próximo a hacer está en `docs/PENDIENTES.md`. Actualizarlo al cerrar una sesión.

## Al terminar una tarea
Apenas una función o arreglo está terminado y probado, **se sube enseguida a `dev` en GitHub, sin pedir permiso**, con la skill `terminar`. Vale también si se trabajó en otra rama: tiene que quedar en `dev`. Solo se pide permiso si no se pudo probar. Los hooks de `.claude/` lo controlan: no saltearlos con `git push` directo.

La skill hace los pasos 2 y 3 de "Deploy workflow". El deploy a Vercel (paso 1) es aparte y se hace cuando el usuario lo pide.
