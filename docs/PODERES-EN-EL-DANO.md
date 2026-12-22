# Idea: poderes por subclase en el cálculo de daño

Estado: **hecho (2026-12-19) en las dos pestañas de la Simulación del Build** ("Escenario").
Cómo funciona, dónde vive cada cosa, trampas y pendientes: [ESCENARIO-PODERES.md](ESCENARIO-PODERES.md).

Lo que sigue es la idea original (2026-12-03).

## Qué se quiere

Poder elegir los poderes de la subclase (pasivos y activos, con su nivel) y ver con ellos:

1. **El daño del arma**: el golpe normal, mínimo y máximo, como lo muestra la hoja de personaje del juego.
2. **El daño de cada habilidad** que usa el arma (Impacto vigoroso, Cruz del Sur, Riposte, etc.).

Todo **en crudo**: el daño que sale del personaje, sin descontar la armadura ni las resistencias de un objetivo.

## Por qué

Hoy la calculadora no aplica ningún poder al golpe normal, así que da menos que el juego.

Caso medido: Martillo de Cthulu (Legendaria), Fuerza base 84, sin joyería.

| Fuente | Daño base |
|---|---|
| Juego (hoja de personaje) | 509 - 613 |
| Calculadora hoy | 434 - 524 |

La diferencia sale de la pasiva **Anatomía letal** nivel 5 (+15% daño aplastante), que la calculadora
no tiene en cuenta, y de la Fuerza cargada en el perfil (parecía ~74 en vez de 84).

Con Fuerza 84 y Anatomía letal, siguiendo `Formulas.md` al pie de la letra, da **509 - 613**, igual que el juego.

## Lo que confirmó ese caso

- **Los % por tipo de daño** de los poderes ("Daño aplastante +15%", "Daño cortante +10%"...) se aplican
  al daño propio del arma de ese tipo (paso 1.b de `Formulas.md`).
- **El reparto del bonus de atributo es el de la doc literal**: la parte de cada tipo es
  `máximo del tipo con el %` / `total máximo sin el %`. La suma da más de 1, así que el % también
  infla el bonus de ese tipo. Parecía un error de cuentas en el caso de uso de la doc (línea 96), pero es lo que hace el juego.
  Repartirlo "proporcional" (que sume 1) da 487 - 591 y no coincide.

## Cómo se pensó

- **Elegir la subclase** y que aparezcan sus poderes (los del Entrenador), cada uno con su nivel del 0 al 5.
- **Los pasivos** que afectan el daño (Anatomía letal, Atlético, etc.) se aplican siempre que estén elegidos.
- **Los buffs activos** que se prenden y se apagan (por ejemplo, los de "Bonus de daño %") van con un checkbox
  para verlos encendidos o apagados.
- **Resultado**: el golpe normal con todo aplicado y, debajo, el daño de cada habilidad del arma con esos mismos modificadores.
- Mostrar el paso a paso de la fórmula ayuda a compararlo con el juego.

## Qué validar en el juego

- **Impacto vigoroso con Anatomía letal**: el 180-240 aplastante del poder entra en el paso 1.a, así que
  podría recibir también el +15% y una parte inflada del bonus. Hoy se suma fijo al final. Medirlo
  cuando el golpe normal ya coincida.
- **Cruz del Sur y Riposte** con pasivas de % activas. Sus fórmulas se validaron sin tenerlas en cuenta.
- **Buffs de "Bonus de daño %" y "Daño de arma %"** (pasos 3.b y 3.d).

## Relacionado

- `Formulas.md`: fórmula de daño oficial.
- Backlog: "Lista de poderes con checkbox y nivel", al estilo de Regnum Tools (damage / mitigation).
  Esta idea es el primer paso, solo para daño en crudo. La mitigación contra armadura queda para después.
