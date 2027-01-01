'use client';

import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/I18nProvider';

interface StepIntroProps {
  step: number;
  title: string;
  children: React.ReactNode;
}

/** Recuadro guia al inicio de cada paso del Build. */
export function StepIntro({ step, title, children }: StepIntroProps) {
  return (
    <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3">
      <div className="flex items-start gap-3">
        <span className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-600 text-white text-base font-semibold">
          {step}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-amber-300">{title}</h2>
          <div className="mt-1 text-base text-zinc-200 space-y-1">{children}</div>
        </div>
      </div>
    </div>
  );
}

interface StepNavProps {
  prev?: { label: string; onClick: () => void };
  next?: { label: string; onClick: () => void };
  /** Aviso cuando falta completar algo del paso; no bloquea el avance. */
  hint?: string;
}

/** Botones Volver / Continuar al pie de cada paso del Build. */
export function StepNav({ prev, next, hint }: StepNavProps) {
  const t = useT();
  return (
    <div className="mt-6 pt-4 border-t border-zinc-800 flex flex-col-reverse sm:flex-row sm:items-center gap-3">
      {prev ? (
        <Button variant="ghost" onClick={prev.onClick} className="self-start">
          ← {t('Volver a {paso}', { paso: prev.label })}
        </Button>
      ) : <span />}
      {next && (
        <div className="sm:ml-auto flex flex-col sm:items-end gap-1.5">
          {hint && <p className="text-sm text-zinc-400">{hint}</p>}
          <Button size="lg" onClick={next.onClick}>
            {t('Continuar con {paso}', { paso: next.label })} →
          </Button>
        </div>
      )}
    </div>
  );
}

interface WithSidePanelProps {
  children: React.ReactNode;
  panel: React.ReactNode;
}

/**
 * Contenido del paso a la izquierda y un panel de resultado a la derecha que queda fijo al
 * bajar (dentro de una ventana, pegado a su borde: ahí no está la barra). En pantallas chicas el panel va al final.
 */
export function WithSidePanel({ children, panel }: WithSidePanelProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="space-y-4 min-w-0">{children}</div>
      <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:[dialog_&]:top-0">{panel}</aside>
    </div>
  );
}
