'use client';

import { useId, useState } from 'react';
import { useT } from '@/i18n/I18nProvider';

export type GuideStatus = 'done' | 'todo' | 'optional' | 'result';

const STATUS: Record<GuideStatus, { label: string; pill: string; number: string }> = {
  done: { label: 'Listo', pill: 'border-emerald-700/60 bg-emerald-500/10 text-emerald-300', number: 'bg-emerald-600 text-white' },
  todo: { label: 'Falta', pill: 'border-amber-600/60 bg-amber-500/15 text-amber-300', number: 'bg-amber-600 text-white' },
  optional: { label: 'Opcional', pill: 'border-zinc-700 bg-zinc-800 text-zinc-300', number: 'bg-zinc-700 text-zinc-100' },
  result: { label: 'Se calcula solo', pill: 'border-sky-800/60 bg-sky-500/10 text-sky-300', number: 'bg-zinc-700 text-zinc-100' },
};

interface GuideStepProps {
  n: number;
  title: string;
  /** Qué hay que hacer acá y para qué sirve, en una o dos frases. */
  hint?: React.ReactNode;
  status: GuideStatus;
  /** Reemplaza el texto del estado (ej. "3 bonus"). */
  statusText?: string;
  /** Acción del punto (Limpiar, Cambiar arma…). */
  action?: React.ReactNode;
  /** Se puede plegar; `defaultOpen` dice cómo arranca. */
  collapsible?: boolean;
  defaultOpen?: boolean;
  id?: string;
  children: React.ReactNode;
}

/** Un punto numerado dentro de un paso del Build: qué hacer, para qué sirve y si ya está. */
export function GuideStep({ n, title, hint, status, statusText, action, collapsible = false, defaultOpen = true, id, children }: GuideStepProps) {
  const t = useT();
  const bodyId = useId();
  const [open, setOpen] = useState(defaultOpen);
  const isOpen = !collapsible || open;
  const s = STATUS[status];

  const heading = (
    <>
      <span aria-hidden className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${s.number}`}>
        {n}
      </span>
      <span className="min-w-0 text-lg font-semibold text-zinc-100">{title}</span>
      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-sm font-medium ${s.pill}`}>{status === 'done' && <span aria-hidden>✓ </span>}{statusText ?? t(s.label)}</span>
    </>
  );

  return (
    <section id={id} className={`scroll-mt-20 rounded-lg border bg-zinc-900 ${status === 'todo' ? 'border-amber-600/50' : 'border-zinc-800'}`}>
      <div className="px-4 pt-3 pb-3">
        <div className="flex items-center gap-3">
          <h3 className="min-w-0 flex-1">
            {collapsible ? (
              <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={bodyId} className="flex w-full cursor-pointer items-center gap-2.5 text-left">
                {heading}
                <svg className={`ml-auto h-4 w-4 shrink-0 text-zinc-300 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            ) : (
              <span className="flex items-center gap-2.5">{heading}</span>
            )}
          </h3>
          {action}
        </div>
        {hint && <div className="mt-1 text-base text-zinc-300 sm:pl-[2.375rem]">{hint}</div>}
      </div>
      {/* Plegado queda montado: los formularios guardan lo que se está editando */}
      <div id={bodyId} hidden={!isOpen} className="px-4 pb-4">{children}</div>
    </section>
  );
}
