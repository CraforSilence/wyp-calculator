'use client';

import { useEffect } from 'react';
import { useI18n } from '@/i18n/I18nProvider';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  const { lang } = useI18n();
  // El título de la pestaña lo pone el layout de cada página, en español. En inglés se reemplaza acá.
  useEffect(() => {
    if (lang !== 'en') return;
    const wanted = `${title} · WypForge`;
    let original = document.title;
    const apply = () => {
      if (document.title === wanted) return;
      original = document.title;
      document.title = wanted;
    };
    apply();
    // Al navegar, Next escribe el suyo después de este efecto
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    // Al salir o pasar a español queda el último que puso Next (puede ser ya el de la página siguiente)
    return () => {
      observer.disconnect();
      if (document.title === wanted) document.title = original;
    };
  }, [lang, title]);

  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">{title}</h1>
        {description && <p className="text-base text-zinc-300 mt-1">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
