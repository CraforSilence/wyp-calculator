import { Fragment } from 'react';
import { Card } from '@/components/ui/Card';
import { LabelWithIcon } from '@/components/ui/LabelWithIcon';
import type { TFunction } from '@/i18n/I18nProvider';
import { TRANSMUTATION_BLOCKED, TRANSMUTATION_FIXED, TRANSMUTATION_GROUPS, TRANSMUTATION_ITEM } from '@/data/transmutation';
import { ItemIcon } from './ItemIcon';

export function TransmutationArtifact({ t }: { t: TFunction }) {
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

      <Card title={<span className="text-green-300">✓ {t('Se puede cambiar')}</span>}>
        <p className="mb-3 text-sm text-zinc-300">{t('Cualquiera por otro de su mismo grupo.')}</p>
        <div className="space-y-3">
          {TRANSMUTATION_GROUPS.map((g) => (
            <section key={g.label} className="rounded-md border border-zinc-800 bg-zinc-950/40 px-3 py-2.5">
              <h4 className="mb-2 text-sm font-semibold text-zinc-300">{t(g.label)}</h4>
              <div className="flex flex-wrap items-center gap-2 text-base text-zinc-100">
                {g.mods.map((m, i) => (
                  <Fragment key={m}>
                    {i > 0 && <Swap className="text-green-400" />}
                    <LabelWithIcon label={m} text={t(m)} />
                  </Fragment>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Card>

      <Card title={<span className="text-red-300">✕ {t('No se puede cambiar')}</span>}>
        <ul className="space-y-2 text-base text-zinc-200">
          {TRANSMUTATION_BLOCKED.map(([a, b]) => (
            <li key={a} className="flex flex-wrap items-center gap-2">
              <LabelWithIcon label={a} text={t(a)} />
              <Swap className="text-red-400" blocked />
              <LabelWithIcon label={b} text={t(b)} />
            </li>
          ))}
          {TRANSMUTATION_FIXED.map((m) => (
            <li key={m} className="flex flex-wrap items-center gap-2">
              <LabelWithIcon label={m} text={t(m)} />
              <span className="text-sm text-zinc-400">{t('(por ningún otro)')}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

/** Flechas de ida y vuelta; tachadas si el cambio no se permite */
function Swap({ className, blocked = false }: { className: string; blocked?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={`h-4 w-4 shrink-0 ${className}`} aria-hidden>
      <path d="M3 7h13M13 4l3 3-3 3M17 13H4M7 10l-3 3 3 3" />
      {blocked && <path d="M4 18L16 2" strokeWidth={2.4} />}
    </svg>
  );
}
