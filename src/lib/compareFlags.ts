/**
 * Quién es el mejor en cada dato de una comparación. En todas las métricas gana el número más alto;
 * `null` = no se compara. Solo se marca con 2 o más y si no empatan todos.
 */
export function bestFlags<T, K extends string>(items: T[], idOf: (item: T) => string, metrics: Record<K, (item: T) => number | null>) {
  const keys = Object.keys(metrics) as K[];
  const top = {} as Record<K, number>;
  const flags = new Map(items.map((item) => [idOf(item), {} as Record<K, boolean>]));
  for (const key of keys) {
    const values = items.map(metrics[key]);
    top[key] = Math.max(...values.map((v) => v ?? -Infinity));
    const allTied = values.every((v) => v === top[key]);
    items.forEach((item, i) => {
      flags.get(idOf(item))![key] = items.length >= 2 && values[i] !== null && values[i] === top[key] && !allTied;
    });
  }
  return { top, flags };
}
