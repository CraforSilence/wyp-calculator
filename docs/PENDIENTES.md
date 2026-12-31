# Pendientes

Lo que falta, para retomar. Al terminar algo se borra de acá. Última actualización: 2026-12-31.

**Publicado en Vercel:** `02e34fb` (2026-12-31). `master` está atrasada respecto de `dev`: se actualiza por PR, cuando el
usuario lo pide.

## Siguiente: vistas de celular

- `/armas` y `/armadura`: páginas muy largas. Idea: tarjetas compactas, y vista Lista también en Armas.
- `/rankings`: corta los nombres.
- `/crafteo`: la tabla no llega a mostrar Gran y Maestre.
- `/build`: los pasos se ven solo con números.

## Diseño

- `/crafteo` y `/battlezone` usan 2/3 del ancho en computadora.
- `/guerra` corta "Gran Muralla de…".
- `/crafteo/materiales`: pasarla a la navegación de `GearGuide`. Ofrecido, falta que el usuario lo confirme.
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
