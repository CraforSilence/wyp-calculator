# Publicar en Vercel (a mano)

Vercel y GitHub no están vinculados: subir a GitHub no publica nada, y publicar no sube nada a GitHub.

- Producción: https://wypforge.vercel.app
- Proyecto en Vercel: `wypforge`, equipo `danu-projects`
- Repo: `CraforSilence/wyp-calculator`

## Una sola vez por computadora

```bash
npx vercel login
npx vercel link --yes --project wypforge --scope danu-projects
```

**Vincular antes de publicar.** Sin eso, Vercel puede crear un proyecto nuevo con el nombre de la carpeta
(`wyp-calculator`) en vez de actualizar `wypforge`. Está vinculada si existe `.vercel/project.json` y dice
`"projectName":"wypforge"`. El comando también crea `.env.local`. Git ignora los dos.

## Publicar

Solo cuando el usuario lo pide.

1. Tener el cambio probado y subido a `dev` con la skill `terminar`. Vercel publica **lo que hay en la carpeta**, no lo
   que está en GitHub: `git status` tiene que estar limpio.
2. Publicar:
   ```bash
   npx vercel --prod
   ```
   Tarda alrededor de medio minuto.
3. Abrir en un navegador la página que cambió, en español y en inglés. Con `curl` no alcanza: el contenido de las
   pestañas de Crafteo no viene en el HTML.
4. `master` no se actualiza solo. Se pasa por PR desde `dev`, cuando el usuario lo pide. Nunca `git push origin master`.

## Vista previa (opcional)

```bash
npx vercel
```

Da un link temporal sin tocar producción.
