'use client';

import { useState } from 'react';
import { useT } from '@/i18n/I18nProvider';

// Barra de acciones de las tarjetas de Armas y Armaduras: botones cuadrados solo con ícono, todos del
// mismo tamaño y en una línea; el nombre aparece al pasar el mouse (y lo leen los lectores de pantalla).
// En celular quedan "Ver detalle" y un botón "⋯" que muestra las demás.

const PATHS = {
  view: ['M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z', 'M15 12a3 3 0 11-6 0 3 3 0 016 0z'],
  share: ['M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z'],
  duplicate: ['M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'],
  edit: ['M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'],
  reset: ['M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'],
  hide: ['M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21'],
  delete: ['M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'],
} as const;

type Kind = keyof typeof PATHS;

function ActionButton({ kind, label, onClick, danger, accent, collapsed }: {
  kind: Kind; label: string; onClick: () => void; danger?: boolean; accent?: boolean;
  /** En celular no se ve hasta tocar "Más acciones" */
  collapsed?: boolean;
}) {
  const tone = danger
    ? 'text-zinc-300 hover:text-red-300 hover:border-red-700/60 hover:bg-red-950/40'
    : accent
      ? 'text-amber-300 hover:text-amber-200 hover:border-amber-600/60 hover:bg-amber-950/40'
      : 'text-zinc-300 hover:text-zinc-100 hover:border-zinc-500 hover:bg-zinc-800';
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`${collapsed ? 'hidden sm:inline-flex' : 'inline-flex'} h-8 w-8 items-center justify-center rounded-md border border-zinc-700/70 bg-zinc-900 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 ${tone}`}
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
        {PATHS[kind].map((d) => <path key={d} strokeLinecap="round" strokeLinejoin="round" d={d} />)}
      </svg>
    </button>
  );
}

export function CardActions({
  onView, onShare, onDuplicate, duplicateLabel, onEdit, onReset, onDelete, deleteMode,
}: {
  onView?: () => void;
  onShare?: () => void;
  onDuplicate?: () => void;
  /** Texto del botón de duplicar si no es "Duplicar" (ej. "Duplicar como temporal") */
  duplicateLabel?: string;
  onEdit?: () => void;
  /** Solo se muestra si hay algo que restaurar */
  onReset?: () => void;
  onDelete?: () => void;
  /** Los precargados se ocultan; los propios se eliminan */
  deleteMode?: 'hide' | 'delete';
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const collapsed = !open;
  return (
    <div className="flex shrink-0 items-center gap-1">
      {onView && <ActionButton kind="view" label={t('Ver detalle')} onClick={onView} accent />}
      {onShare && <ActionButton kind="share" label={t('Compartir')} collapsed={collapsed} onClick={onShare} />}
      {onDuplicate && <ActionButton kind="duplicate" label={duplicateLabel ?? t('Duplicar')} collapsed={collapsed} onClick={onDuplicate} />}
      {onEdit && <ActionButton kind="edit" label={t('Editar')} collapsed={collapsed} onClick={onEdit} />}
      {onReset && <ActionButton kind="reset" label={t('Restaurar original')} collapsed={collapsed} onClick={onReset} />}
      {onDelete && (
        <ActionButton
          kind={deleteMode === 'hide' ? 'hide' : 'delete'}
          label={deleteMode === 'hide' ? t('Ocultar') : t('Eliminar')}
          onClick={onDelete}
          collapsed={collapsed}
          danger
        />
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? t('Menos acciones') : t('Más acciones')}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-700/70 bg-zinc-900 text-zinc-300 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 sm:hidden"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={4} />}
        </svg>
      </button>
    </div>
  );
}
