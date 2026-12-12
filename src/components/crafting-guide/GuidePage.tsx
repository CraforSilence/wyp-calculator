'use client';

import { Fragment, useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { useT } from '@/i18n/I18nProvider';
import type { GuideTopic } from './topics';

// Página con pestañas de la sección Crafteo. El id de cada pestaña va en la URL (#id) para compartirla.
export function GuidePage({ title, description, topics }: { title: string; description: string; topics: GuideTopic[] }) {
  const t = useT();
  const [topicId, setTopicId] = useState<string | undefined>(topics[0]?.id);

  // El hash se lee recién en el cliente; también sigue los botones atrás/adelante
  useEffect(() => {
    const sync = () => {
      const id = window.location.hash.slice(1);
      setTopicId(topics.some((g) => g.id === id) ? id : topics[0]?.id);
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [topics]);

  const select = (id: string) => {
    setTopicId(id);
    history.replaceState(null, '', `#${id}`);
  };

  const topic = topics.find((g) => g.id === topicId);

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={t(title)}
        description={t(description)}
      />

      {topics.length === 0 ? (
        <Card>
          <p className="text-base text-zinc-300">{t('Estamos armando esta guía. Muy pronto.')}</p>
        </Card>
      ) : (
        <>
          {/* Mismo selector que la Tabla de daño; en celular se desplaza de costado */}
          <nav className="mb-3 max-w-full overflow-x-auto" aria-label={t('Temas de la guía')}>
            <div className="inline-flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5">
              {topics.map((g, i) => {
                const active = g.id === topicId;
                return (
                  <Fragment key={g.id}>
                  {g.newGroup && i > 0 && <span className="mx-1 w-px self-stretch bg-zinc-600" aria-hidden />}
                  <button
                    onClick={() => select(g.id)}
                    aria-pressed={active}
                    className={`whitespace-nowrap px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
                      active ? 'bg-amber-900/30 text-amber-300' : 'text-zinc-300 hover:text-zinc-100'
                    }`}
                  >
                    {t(g.label)}
                  </button>
                  </Fragment>
                );
              })}
            </div>
          </nav>
          {topic && <div key={topic.id} className="space-y-3">{topic.render(t)}</div>}
        </>
      )}
    </div>
  );
}
