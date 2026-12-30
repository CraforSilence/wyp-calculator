'use client';

import type { Subclase } from '@/types/character';
import { ALL_SUBCLASES, SUBCLASE_MAIN_STAT, claseDe } from '@/lib/engine/constants';
import { SubclassIcon } from '@/components/icons/CharacterIcons';
import { useT } from '@/i18n/I18nProvider';

/** Las seis subclases en tarjetas, con su clase y su atributo principal: elegir la subclase ya define la clase. */
export function SubclassCards({ value, onChange }: { value: Subclase; onChange: (subclase: Subclase) => void }) {
  const t = useT();
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-6" role="group" aria-label={t('Subclase')}>
      {ALL_SUBCLASES.map((sub) => (
        <button
          key={sub}
          type="button"
          onClick={() => onChange(sub)}
          aria-pressed={value === sub}
          className={`rounded-lg border-2 px-3 py-4 text-center transition-colors cursor-pointer ${
            value === sub
              ? 'border-amber-500 bg-amber-600/20 text-amber-300'
              : 'border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-zinc-600'
          }`}
        >
          <SubclassIcon subclase={sub} className="mx-auto mb-1 h-12 w-12" />
          <span className="block text-base font-semibold">{t(sub)}</span>
          <span className="block text-sm text-zinc-300">{t(claseDe(sub))} · {t(SUBCLASE_MAIN_STAT[sub])}</span>
        </button>
      ))}
    </div>
  );
}
