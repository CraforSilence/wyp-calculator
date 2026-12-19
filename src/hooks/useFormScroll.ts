import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Lleva la vista al formulario de edición (que está arriba de la lista) al abrirlo, y la devuelve
 * a donde estaba el usuario al guardar o cancelar.
 */
export function useFormScroll() {
  const formRef = useRef<HTMLDivElement>(null);
  const returnY = useRef<number | null>(null);
  const [openCount, setOpenCount] = useState(0);

  useEffect(() => {
    if (openCount) formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [openCount]);

  /** Llamar al abrir el formulario. Guarda la posición solo la primera vez (si ya estaba abierto, el alto cambia). */
  const toForm = useCallback(() => {
    if (returnY.current === null) returnY.current = window.scrollY;
    setOpenCount((n) => n + 1);
  }, []);

  /** Llamar al cerrar el formulario: vuelve a la posición de antes de abrirlo. */
  const back = useCallback(() => {
    const y = returnY.current;
    returnY.current = null;
    if (y !== null) requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'smooth' }));
  }, []);

  return { formRef, toForm, back };
}
