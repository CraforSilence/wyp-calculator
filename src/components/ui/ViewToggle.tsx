'use client';

import type { ListView } from '@/hooks/useListView';
import { useT } from '@/i18n/I18nProvider';

/** Botones Tarjetas / Lista (el estado sale de useListView). */
export function ViewToggle({ view, onChange }: { view: ListView; onChange: (v: ListView) => void }) {
  const t = useT();
  return (
    <div className="flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5" role="group" aria-label={t('Vista')}>
      {(['cards', 'list'] as const).map((v) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          aria-pressed={view === v}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-sm transition-colors cursor-pointer ${
            view === v ? 'bg-amber-900/30 text-amber-300' : 'text-zinc-300 hover:text-zinc-100'
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
            {v === 'cards'
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z" />
              : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
          {v === 'cards' ? t('Tarjetas') : t('Lista')}
        </button>
      ))}
    </div>
  );
}
