# Pendientes

Lo que falta, para retomar. Al terminar algo se borra de acá. Última actualización: 2026-12-31.

**Publicado en Vercel:** `caf7aca` (2026-12-31), igual que `master` (PR #3).

## Diseño

- Tipografía: unificada en Armas, Armaduras y Joyería. Falta pasar la misma escala por Build, Crafteo y Entrenador.
- Crafteo ya nombra las joyas por categoría (Halloween, Fuerte…), pero el desplegable del Build sigue con "Vare Eidahan"
  y "Mercader". Ofrecido, falta que el usuario lo confirme.

## Datos por confirmar con capturas

- Vare Eidahan: nombre completo de "Lingote de aleación esp…" y "Esencia Nigromántica de…"
  ([PRECARGADOS.md](PRECARGADOS.md)).
- Tabla de crafteo: ver "Lo que falta confirmar" en [CRAFTEO.md](CRAFTEO.md).
- Armas de jefes: ver "Pendientes" en [GUIA-CRAFTEO.md](GUIA-CRAFTEO.md).

## Código

- Dividir `BuildArma.tsx` y `BuildArmadura.tsx` (600 líneas cada uno).
- Compartir lo repetido entre los comparadores de armas y de armaduras.
- `ShareButton.tsx` y `src/data/armor-presets.ts` parecen sin uso: nadie los importa. Confirmarlo antes de borrar.
- Traducciones sobrantes en `src/i18n/en.ts` (hasta 67, contadas antes de sumar las joyas).
