'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { useT } from '@/i18n/I18nProvider';

/** Volver un catálogo (armas, sets, joyas) a como vino. Va al pie de la página y siempre pide confirmación. */
export function FactoryReset({ changes, onReset }: {
  changes: { propios: number; editados: number; ocultos: number };
  onReset: () => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { propios, editados, ocultos } = changes;
  if (!propios && !editados && !ocultos) return null;

  return (
    <div className="mt-10 border-t border-zinc-800 pt-4 text-center">
      <Button variant="danger-ghost" size="sm" onClick={() => setOpen(true)}>{t('Volver a los de fábrica…')}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={t('¿Volver a los de fábrica?')} size="md">
        <ul className="list-disc space-y-1 pl-5 text-left text-base text-zinc-200">
          {propios > 0 && <li className="font-semibold text-red-300">{t('Se eliminan los que creaste o importaste: {n}', { n: propios })}</li>}
          {editados > 0 && <li>{t('Pierden tus cambios los que editaste: {n}', { n: editados })}</li>}
          {ocultos > 0 && <li>{t('Se vuelven a mostrar los ocultos: {n}', { n: ocultos })}</li>}
        </ul>
        {(propios > 0 || editados > 0) && <p className="mt-3 text-left text-base text-zinc-300">{t('No se puede deshacer. Si querés conservar alguno, compartilo antes y guardá el código.')}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setOpen(false)}>{t('Cancelar')}</Button>
          <Button variant="danger" onClick={() => { onReset(); setOpen(false); toast(t('Listo: quedaron los de fábrica'), 'success'); }}>
            {t('Volver a los de fábrica')}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
