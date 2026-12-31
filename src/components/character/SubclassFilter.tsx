'use client';

import { SubclassIcon } from '@/components/icons/CharacterIcons';
import { ALL_SUBCLASES } from '@/lib/engine/constants';
import type { Subclase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';

const SIZES = {
  md: { button: 'min-h-10 gap-1.5 rounded-md px-3 py-1 text-sm', icon: 'h-6 w-6' },
  lg: { button: 'min-h-12 gap-2 rounded-lg px-4 py-2 text-base', icon: 'h-8 w-8' },
};

/** Las seis subclases con su ícono, para filtrar o elegir una. Con `all` suma el botón "Todas". */
export function SubclassFilter<T extends 'Todas' | Subclase>({ value, onChange, all, size = 'md' }: {
  value: T;
  onChange: (value: T) => void;
  all?: 'Todas' extends T ? boolean : never;
  size?: keyof typeof SIZES;
}) {
  const t = useT();
  const options = (all ? ['Todas', ...ALL_SUBCLASES] : ALL_SUBCLASES) as T[];
  const s = SIZES[size];
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="group" aria-label={t('Subclase')}>
      {options.map((sc) => (
        <button
          key={sc}
          type="button"
          onClick={() => onChange(sc)}
          aria-pressed={value === sc}
          className={`flex items-center justify-center border font-medium transition-colors cursor-pointer ${s.button} ${
            sc === 'Todas' ? 'col-span-2' : ''
          } ${
            value === sc
              ? 'bg-amber-900/30 border-amber-700 text-amber-300'
              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
          }`}
        >
          {sc !== 'Todas' && <SubclassIcon subclase={sc as Subclase} className={s.icon} />}
          {t(sc)}
        </button>
      ))}
    </div>
  );
}
