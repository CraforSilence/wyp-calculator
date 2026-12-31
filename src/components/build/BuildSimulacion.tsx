'use client';

import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SimOfensiva } from './SimOfensiva';
import { SimDefensiva } from './SimDefensiva';
import { useT } from '@/i18n/I18nProvider';

const MODES = [
  { id: 'ofensiva', icon: '⚔️', question: '¿Cuánto daño le hacés?', uses: 'Tu arma contra la armadura de un enemigo.' },
  { id: 'defensiva', icon: '🛡️', question: '¿Cuánto daño te hacen?', uses: 'El arma de un enemigo contra tu armadura.' },
] as const;

interface BuildSimulacionProps {
  /** Lleva al paso del Build donde se carga lo que falta. */
  onGoTo?: (step: 'build' | 'armas' | 'armadura') => void;
}

export function BuildSimulacion({ onGoTo }: BuildSimulacionProps) {
  const t = useT();
  const [mode, setMode] = useLocalStorage<(typeof MODES)[number]['id']>('regnum-sim-tab', 'ofensiva');

  return (
    <div className="space-y-5">
      {/* Cada modo responde una pregunta distinta */}
      <div>
        <h3 className="mb-2 text-lg font-semibold text-zinc-100">{t('¿Qué querés saber?')}</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                aria-pressed={active}
                className={`cursor-pointer rounded-lg border px-4 py-3 text-left transition-colors ${
                  active ? 'border-amber-500 bg-amber-500/10' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-600'
                }`}
              >
                <span className={`flex items-center gap-2 text-base font-semibold ${active ? 'text-amber-300' : 'text-zinc-100'}`}>
                  <span aria-hidden>{m.icon}</span>
                  {t(m.question)}
                </span>
                <span className="mt-0.5 block text-base text-zinc-300">{t(m.uses)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'defensiva' ? <SimDefensiva onGoTo={onGoTo} /> : <SimOfensiva onGoTo={onGoTo} />}
    </div>
  );
}
