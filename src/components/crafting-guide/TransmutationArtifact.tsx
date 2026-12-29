'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { LabelWithIcon } from '@/components/ui/LabelWithIcon';
import type { TFunction } from '@/i18n/I18nProvider';
import { TRANSMUTATION_BLOCKED, TRANSMUTATION_GROUPS, TRANSMUTATION_ITEM } from '@/data/transmutation';
import { ItemIcon } from './ItemIcon';

const ROWS = [
  ...TRANSMUTATION_GROUPS,
  { label: 'No se pueden cambiar', mods: TRANSMUTATION_BLOCKED.flat(), unconfirmed: false },
];

export function TransmutationArtifact({ t }: { t: TFunction }) {
  const [mod, setMod] = useState(TRANSMUTATION_GROUPS[0].mods[0]);
  const group = TRANSMUTATION_GROUPS.find((g) => g.mods.includes(mod));
  const blockedWith = TRANSMUTATION_BLOCKED.find((p) => p.includes(mod))?.find((m) => m !== mod);

  return (
    <>
      <Card>
        <div className="flex items-start gap-3">
          <ItemIcon name={TRANSMUTATION_ITEM.name} className="h-10 w-10" />
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-sky-300 leading-tight">{t(TRANSMUTATION_ITEM.name)}</h3>
            <p className="mt-0.5 text-sm text-zinc-400">
              {t('Misceláneo')} · {t('Requiere nivel {n}', { n: TRANSMUTATION_ITEM.requiredLevel })} ·{' '}
              <span className="text-orange-300/80">{t('Vinculado al personaje')}</span>
            </p>
          </div>
        </div>
        <p className="mt-3 text-base text-zinc-200">
          {t('Permite intercambiar un modificador de un ítem por otro de igual tipo.')}
        </p>
      </Card>

      <Card title={t('¿Qué modificador querés cambiar?')}>
        <div className="space-y-3">
          {ROWS.map((g) => (
            <div key={g.label} role="group" aria-label={t(g.label)}>
              <div className="mb-1 text-sm text-zinc-400">{t(g.label)}</div>
              <div className="flex flex-wrap gap-1.5">
                {g.mods.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMod(m)}
                    aria-pressed={m === mod}
                    className={`rounded border px-2.5 py-1 text-sm font-medium transition-colors cursor-pointer ${
                      m === mod
                        ? 'border-amber-600 bg-amber-900/30 text-amber-300'
                        : 'border-zinc-700 bg-zinc-950/40 text-zinc-200 hover:border-zinc-500'
                    }`}
                  >
                    <LabelWithIcon label={m} text={t(m)} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-zinc-800 pt-3" aria-live="polite" data-testid="transmutation-result">
          {group ? (
            <>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-base text-zinc-100">
                <LabelWithIcon label={mod} text={t(mod)} />
                <span className="font-bold text-amber-400" aria-hidden>&gt;</span>
                {group.mods.filter((m) => m !== mod).map((m, i) => (
                  <span key={m} className="inline-flex items-center gap-x-3">
                    {i > 0 && <span className="text-sm text-zinc-400">{t('o')}</span>}
                    <span className="text-green-300"><LabelWithIcon label={m} text={t(m)} /></span>
                  </span>
                ))}
              </div>
              {group.unconfirmed && (
                <p className="mt-2 text-sm text-zinc-400">{t('Sin confirmar: lo deducimos de la regla "de igual tipo".')}</p>
              )}
            </>
          ) : (
            <p className="text-base text-red-300">
              {t('No se puede cambiar {a} por {b}, ni al revés.', { a: t(mod), b: t(blockedWith!) })}
            </p>
          )}
        </div>
      </Card>

      <p className="text-sm text-zinc-400">
        {t('Todavía no confirmamos si se puede pasar de un tipo físico a uno mágico.')}
      </p>
    </>
  );
}
