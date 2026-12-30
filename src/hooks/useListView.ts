import { useEffect, useState } from 'react';

export type ListView = 'cards' | 'list';

/** Vista de una lista: tarjetas (la principal) o tabla. Se recuerda en el navegador con esa clave. */
export function useListView(storageKey: string) {
  const [view, setView] = useState<ListView>('cards');
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la vista guardada solo se conoce en el cliente
    try { if (localStorage.getItem(storageKey) === 'list') setView('list'); } catch { /* sin storage */ }
  }, [storageKey]);
  const changeView = (v: ListView) => {
    setView(v);
    try { localStorage.setItem(storageKey, v); } catch { /* sin storage */ }
  };
  return { view, changeView };
}
