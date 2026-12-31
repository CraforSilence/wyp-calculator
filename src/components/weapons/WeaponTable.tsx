'use client';

import type { WeaponItem, WeaponListActions } from './WeaponsByClass';
import { Badge, rarezaToBadgeVariant } from '@/components/ui/Badge';
import { CardActions } from '@/components/ui/CardActions';
import { WeaponIcon } from '@/components/icons/WeaponIcon';
import { useT } from '@/i18n/I18nProvider';

/** Las mismas armas que WeaponCard, en tabla. En celular quedan nombre, daño y DPS: el resto está en la ficha. */
export function WeaponTable({ items, isModified, onView, onEdit, onDelete, onDuplicate, onShare, onReset }: WeaponListActions & { items: WeaponItem[] }) {
  const t = useT();
  const th = 'py-2 px-2 text-sm font-semibold text-zinc-400';
  const num = 'py-2 px-2 text-right tabular-nums whitespace-nowrap';
  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900">
      <table className="w-full text-base">
        <thead>
          <tr className="border-b border-zinc-800 text-left">
            <th className={`${th} sm:px-3`}>{t('Nombre')}</th>
            {/* Anchos fijos: las columnas quedan alineadas entre las tablas de cada tipo */}
            <th className={`${th} text-right sm:w-28`}>{t('Daño')}</th>
            <th className={`${th} text-right hidden sm:table-cell w-24`}>{t('Promedio')}</th>
            <th className={`${th} text-right sm:w-20`}>{t('DPS')}</th>
            <th className={`${th} text-right hidden sm:table-cell w-20`}>{t('Crit')}</th>
            <th className={`${th} text-right hidden sm:table-cell w-20`}>{t('Vel')}</th>
            <th className={`${th} hidden sm:table-cell w-56`}></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const { weapon, result } = item;
            const modified = isModified(weapon.id);
            return (
              <tr
                key={weapon.id}
                className={`border-b border-zinc-800/50 last:border-0 hover:bg-zinc-800/30 transition-colors ${
                  !weapon.isDefault ? 'bg-amber-900/5' : modified ? 'bg-yellow-900/10' : ''
                }`}
              >
                <td className="py-2 px-2 sm:px-3">
                  <div className="flex items-center gap-2.5">
                    <WeaponIcon subcategoria={weapon.subcategoria} icon={weapon.icon} className="w-8 h-8 shrink-0 object-contain" />
                    <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <button type="button" onClick={() => onView(item)} className="text-left font-medium leading-snug text-zinc-100 hover:text-amber-300 transition-colors cursor-pointer">
                        {weapon.nombre}
                      </button>
                      <span className="hidden sm:inline-flex"><Badge variant={rarezaToBadgeVariant(weapon.rareza)}>{t(weapon.rareza)}</Badge></span>
                      {modified && <Badge variant="damage">{t('Modificada')}</Badge>}
                    </div>
                  </div>
                </td>
                <td className={`${num} text-zinc-200`}>{result.danoMin}-{result.danoMax}</td>
                <td className={`${num} text-zinc-200 hidden sm:table-cell`}>{result.danoPromedio}</td>
                <td className={`${num} font-bold text-amber-300`}>{result.dpsEfectivo}</td>
                <td className={`${num} text-zinc-300 hidden sm:table-cell`}>{result.critTotalPct}%</td>
                <td className={`${num} text-zinc-300 hidden sm:table-cell`}>{result.velEfectiva}s</td>
                <td className="py-2 px-3 hidden sm:table-cell">
                  <div className="flex justify-end">
                    <CardActions
                      onView={() => onView(item)}
                      onShare={() => onShare(weapon)}
                      onDuplicate={() => onDuplicate(weapon)}
                      duplicateLabel={t('Duplicar como temporal')}
                      onEdit={() => onEdit(weapon)}
                      onReset={onReset && modified ? () => onReset(weapon) : undefined}
                      onDelete={() => onDelete(weapon)}
                      deleteMode={weapon.isDefault ? 'hide' : 'delete'}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
