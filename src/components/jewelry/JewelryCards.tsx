'use client';

import { JEWELRY_BONUS_LABELS } from '@/lib/engine/constants';
import { bonusName, bonusValue } from '@/lib/bonusDisplay';
import { Badge } from '@/components/ui/Badge';
import { CardActions } from '@/components/ui/CardActions';
import { BonusIcon } from '@/components/icons/StatIcons';
import { useT } from '@/i18n/I18nProvider';
import { JewelryCategoryTag } from './JewelryCategory';
import { JewelryIcon } from './JewelryIcon';
import type { JewelryTableProps } from './JewelryTable';

/** Las mismas joyas que JewelryTable, en tarjetas como las de Armas y Armaduras. */
export function JewelryCards({ items, onEdit, onDelete, onDuplicate, onShare, onReset, isModified }: JewelryTableProps) {
  const t = useT();
  if (items.length === 0) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const modified = isModified?.(item.id) ?? false;
        return (
          <div
            key={item.id}
            className={`relative flex min-w-0 flex-col bg-zinc-900 border rounded-lg p-3 sm:p-4 transition-colors ${
              !item.isDefault ? 'border-amber-800/50 hover:border-amber-700/60'
                : modified ? 'border-yellow-800/50 hover:border-yellow-700/60'
                : 'border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex items-start gap-3 pr-10 sm:pr-0">
              <JewelryIcon item={item} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="min-w-0 basis-full break-words text-base font-semibold leading-tight text-zinc-100">{item.nombre}</h4>
                  <JewelryCategoryTag id={item.id} />
                  {modified && <Badge variant="damage">{t('Modificado')}</Badge>}
                </div>
                {item.notas && <p className="mt-1 break-words text-pretty text-sm text-zinc-400">{item.notas}</p>}
              </div>
            </div>

            <ul className="mt-2 space-y-1 border-t border-zinc-800 pt-2 sm:my-3 sm:space-y-1.5 sm:pt-3">
              {item.bonuses.map((b, i) => (
                <li key={i} className="flex items-center justify-between gap-3 text-base">
                  <span className="min-w-0 text-zinc-300"><BonusIcon bonus={b.type} /> {bonusName(t(JEWELRY_BONUS_LABELS[b.type]))}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-amber-300">{bonusValue(JEWELRY_BONUS_LABELS[b.type], b.value)}</span>
                </li>
              ))}
              {item.bonuses.length === 0 && <li className="text-sm text-zinc-500">{t('Sin bonus')}</li>}
            </ul>

            {/* En celular va arriba a la derecha, para no sumar otra fila */}
            <div className="absolute right-3 top-3 rounded-md bg-zinc-900 sm:static sm:mt-auto sm:flex sm:justify-end">
              <CardActions
                onShare={onShare && (() => onShare(item))}
                onDuplicate={() => onDuplicate(item)}
                onEdit={() => onEdit(item)}
                onReset={onReset && modified ? () => onReset(item) : undefined}
                onDelete={() => onDelete(item)}
                deleteMode={item.isDefault ? 'hide' : 'delete'}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
