'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { WeaponDetail } from '@/components/weapons/WeaponDetail';
import { WeaponForm } from '@/components/weapons/WeaponForm';
import { ArmorSetDetail } from '@/components/armor/ArmorSetDetail';
import { ArmorSetForm } from '@/components/armor/ArmorSetForm';
import type { Weapon, WeaponCalcResult } from '@/types/weapon';
import type { CatalogArmorSet } from '@/types/armor';
import type { Subclase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';

// Ver y editar un ítem sin salir de Comparar. "Ver" abre la ficha (con un botón para pasar a editar);
// "Editar" abre directo el formulario. Al guardar se cierra y la comparación se recalcula sola, porque
// la página lee los mismos datos que se acaban de cambiar.

export type CompareModalMode = 'view' | 'edit';

export function WeaponCompareModal({ weapon, result, subclase, mode: initialMode, onSave, onClose }: {
  weapon: Weapon;
  result: WeaponCalcResult;
  subclase: Subclase;
  mode: CompareModalMode;
  onSave: (data: Omit<Weapon, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [mode, setMode] = useState(initialMode);
  // Si se entró por la ficha, cancelar la edición vuelve a la ficha
  const cameFromView = initialMode === 'view';
  return (
    <Modal open onClose={onClose} title={weapon.nombre} size={mode === 'edit' ? 'xl' : 'md'}>
      {mode === 'view' ? (
        <WeaponDetail
          weapon={weapon}
          result={result}
          subclase={subclase}
          actions={<Button size="sm" className="w-full" onClick={() => setMode('edit')}>{t('Editar')}</Button>}
        />
      ) : (
        <WeaponForm
          editingWeapon={weapon}
          onSave={onSave}
          onCancel={cameFromView ? () => setMode('view') : onClose}
        />
      )}
    </Modal>
  );
}

export function ArmorCompareModal({ set, armorClass, subclase, mode: initialMode, onSave, onClose }: {
  set: CatalogArmorSet;
  armorClass: number;
  subclase: string;
  mode: CompareModalMode;
  onSave: (data: Omit<CatalogArmorSet, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState(initialMode);
  const cameFromView = initialMode === 'view';
  return (
    <Modal open onClose={onClose} title={set.nombre} size="xl">
      {mode === 'view' ? (
        <ArmorSetDetail set={set} armorClass={armorClass} subclase={subclase} onEdit={() => setMode('edit')} />
      ) : (
        <ArmorSetForm
          inModal
          editingSet={set}
          onSave={onSave}
          onCancel={cameFromView ? () => setMode('view') : onClose}
        />
      )}
    </Modal>
  );
}

/** Franja al pie de una tarjeta de Comparar con los botones Ver y Editar. */
export function CompareCardFooter({ onView, onEdit }: { onView: () => void; onEdit: () => void }) {
  const t = useT();
  const btn = 'inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-700/70 bg-zinc-900 px-2 py-1.5 text-sm transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60';
  return (
    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-zinc-800 pt-3">
      <button type="button" onClick={onView} className={`${btn} text-amber-300 hover:border-amber-600/60 hover:bg-amber-950/40`}>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        {t('Ver')}
      </button>
      <button type="button" onClick={onEdit} className={`${btn} text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800`}>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        {t('Editar')}
      </button>
    </div>
  );
}
