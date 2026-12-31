'use client';

import type { ReactNode } from 'react';
import { useT } from '@/i18n/I18nProvider';

/** Partes iguales en Comparar armas y Comparar armaduras. */

export const MAX_COMPARE = 5;

/** Veredicto en palabras: la frase principal y los detalles (`<li>`). */
export function Verdict({ children, details }: { children: ReactNode; details: ReactNode }) {
  const t = useT();
  return (
    <div className="mb-4 rounded-lg border border-emerald-700/40 bg-emerald-500/5 px-4 py-3">
      <p className="text-sm uppercase tracking-wider text-emerald-400/80 font-semibold mb-1">{t("Veredicto")}</p>
      <p className="text-base text-zinc-100">{children}</p>
      <ul className="mt-1.5 space-y-0.5 text-sm text-zinc-300">{details}</ul>
    </div>
  );
}

/** Buscador a lo ancho, con cuántos van elegidos. */
export function PickerBox({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <div className="mb-4 bg-zinc-900 border border-zinc-800 rounded-lg animate-fade-in-up">
      <div className="px-4 py-3 border-b border-zinc-800">
        <h3 className="text-base font-semibold text-zinc-100">{title} <span className="text-zinc-400 font-normal">({count}/{MAX_COMPARE})</span></h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

/** Lugar vacío al final de las tarjetas: lleva al buscador. No se muestra si ya están los cinco. */
export function AddSlot({ label, count, onClick }: { label: string; count: number; onClick: () => void }) {
  const t = useT();
  const free = MAX_COMPARE - count;
  if (free <= 0) return null;
  return (
    <button
      onClick={onClick}
      className="min-h-40 rounded-lg border-2 border-dashed border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 text-base"
    >
      <span className="text-2xl leading-none">+</span>
      <span>{label}</span>
      <span className="text-sm text-zinc-500">
        {count === 0 ? t("Buscá y elegí en la lista") : (free === 1 ? t('Queda 1 lugar') : t('Quedan {n} lugares', { n: free }))}
      </span>
    </button>
  );
}

/** Aviso cuando hay uno solo elegido. */
export function NeedOneMore({ children }: { children: ReactNode }) {
  return <div className="text-center py-6 text-zinc-400 text-base">{children}</div>;
}

/** Dos opciones pegadas: sin algo (joyería, flechas) o con eso. */
export function OnOffSwitch({ on, onChange, offLabel, onLabel, disabled, title }: {
  on: boolean; onChange: (on: boolean) => void; offLabel: string; onLabel: string; disabled: boolean; title?: string;
}) {
  const cls = (active: boolean) => (active ? 'bg-amber-600 text-white' : 'text-zinc-300 hover:text-zinc-100');
  return (
    <div className="inline-flex rounded-md border border-zinc-700 overflow-hidden text-sm">
      <button onClick={() => onChange(false)} aria-pressed={!on} className={`px-3 py-1.5 transition-colors ${cls(!on)}`}>
        {offLabel}
      </button>
      <button
        onClick={() => onChange(true)}
        disabled={disabled}
        aria-pressed={on}
        title={title}
        className={`px-3 py-1.5 border-l border-zinc-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${cls(on)}`}
      >
        {onLabel}
      </button>
    </div>
  );
}

/** Barras de mayor a menor, cada una en proporción a la mejor. */
export function RankBars({ rows, best, textClass, barClass }: {
  rows: { id: string; name: string; value: number }[]; best: number; textClass: string; barClass: string;
}) {
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.id}>
          <div className="flex justify-between text-sm mb-1">
            <span className="min-w-0 break-words text-zinc-300 mr-2">{r.name}</span>
            <span className={`${textClass} font-semibold`}>{r.value}</span>
          </div>
          <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
            <div className={`h-full ${barClass} rounded-full transition-all`} style={{ width: `${best > 0 ? (r.value / best) * 100 : 0}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
