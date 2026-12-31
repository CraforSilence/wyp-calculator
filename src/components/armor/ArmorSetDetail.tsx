'use client';

import {
  ALL_DAMAGE_TYPES, ARMOR_BONUS_LABELS, ARMOR_SLOT_ICONS, ARMOR_SLOT_LABELS, ARMOR_SLOT_LABEL_OVERRIDES,
  ARMOR_SLOTS_POR_CLASE, DAMAGE_TYPE_LABELS, ITEM_DISTRIBUTION, maxArmorUpgrades, pieceRareza,
} from '@/lib/engine/constants';
import type { ArmorBonus, CatalogArmorSet } from '@/types/armor';
import type { Clase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { BonusIcon, DamageIcon } from '@/components/icons/StatIcons';
import { ArmorSetIcon } from '@/components/icons/ArmorSetIcon';
import { ArmorPieceSummary } from './ArmorPieceSummary';
import { getTotalBonuses, setProtection } from './ArmorSetTable';
import { bonusName, bonusValue } from '@/lib/bonusDisplay';
import { armorPieceIcon } from '@/lib/armorIcons';

/** Ficha de solo lectura de un set: protección, bonus de conjunto y cada pieza con sus stats. */
export function ArmorSetDetail({ set, armorClass, subclase, onEdit, onDuplicate }: {
  set: CatalogArmorSet;
  armorClass: number;
  /** Subclase del personaje: elige los bonus por subclase del total cuando el set no tiene subclase propia */
  subclase?: string;
  onEdit: (set: CatalogArmorSet) => void;
  /** Sin esto no se muestra el botón (ej. en Comparar) */
  onDuplicate?: (set: CatalogArmorSet) => void;
}) {
  const t = useT();
  const clase = set.clase as Clase;
  const { prot, totalProt } = setProtection(set, armorClass);
  // La subclase del set manda; la del personaje solo elige entre las dos de un set por clase (ej. Dragón)
  const totalsSub = set.subclase ?? subclase;
  const totals = getTotalBonuses(set, totalsSub);
  const slots = ARMOR_SLOTS_POR_CLASE[clase].filter((s) => set.pieces[s]);
  const bySub = set.bonusConjuntoPorSubclase && Object.entries(set.bonusConjuntoPorSubclase);

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <ArmorSetIcon set={set} className="w-12 h-12" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-zinc-100">{set.nombre}</h3>
            {!set.isDefault && <Badge variant="info">{t('Propio')}</Badge>}
          </div>
          <p className="text-sm text-zinc-400 mt-0.5">
            {t(clase)}{set.subclase && <> &middot; {t(set.subclase)}</>}
            {set.rareza && <> &middot; {t(set.rareza)}</>} &middot; {t('{n} piezas', { n: slots.length })}
          </p>
          {set.notas && <p className="text-sm text-zinc-300 mt-1 whitespace-pre-line">{set.notas}</p>}
        </div>
      </div>

      {/* Protección del set entero, como en la tarjeta */}
      <section>
        <h4 className="text-sm font-medium text-zinc-300 mb-1.5">
          {t('Protección del set')} <span className="text-zinc-500 font-normal">· {t('Clase de armadura')} {armorClass.toFixed(2)}</span>
        </h4>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 text-center rounded border border-zinc-800 bg-zinc-950/40 p-2">
          {ALL_DAMAGE_TYPES.map((dt) => (
            <div key={dt} title={t(DAMAGE_TYPE_LABELS[dt])}>
              <div className="text-sm text-zinc-400 flex items-center justify-center gap-0.5">
                <DamageIcon type={dt} /> <span className="truncate">{t(DAMAGE_TYPE_LABELS[dt]).slice(0, 4)}</span>
              </div>
              <div className="text-base font-semibold text-zinc-100 tabular-nums">{Math.round(prot.perType[dt] || 0)}</div>
            </div>
          ))}
          <div>
            <div className="text-sm text-zinc-400">{t('Total')}</div>
            <div className="text-base font-bold text-amber-300 tabular-nums">{Math.round(totalProt)}</div>
          </div>
        </div>
      </section>

      {/* Bonus de conjunto: uno solo, o uno por subclase */}
      <section className="grid gap-2 sm:grid-cols-2">
        {bySub && bySub.length > 0 ? (
          bySub.map(([sub, bonuses]) => (
            <BonusBox key={sub} title={t('{sub}, con el set completo:', { sub: t(sub) })} bonuses={bonuses ?? []} />
          ))
        ) : (
          <BonusBox title={t('Con el set completo:')} bonuses={set.bonusConjunto} />
        )}
        <BonusBox
          title={totalsSub ? t('Total de bonus ({sub})', { sub: t(totalsSub) }) : t('Total de bonus')}
          bonuses={totals}
          tone="amber"
        />
      </section>

      {/* Cada pieza en el orden de la clase */}
      <section>
        <h4 className="text-sm font-medium text-zinc-300 mb-1.5">{t('Piezas')}</h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {slots.map((slot) => {
            const piece = set.pieces[slot]!;
            const label = ARMOR_SLOT_LABEL_OVERRIDES[clase]?.[slot] ?? ARMOR_SLOT_LABELS[slot];
            const icon = armorPieceIcon(set.id, slot);
            const upgrades = maxArmorUpgrades(set.familia, clase, slot);
            return (
              <div key={slot} className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
                <div className="flex items-center gap-2 mb-2">
                  {icon ? (
                    <img src={icon} alt="" className="w-9 h-9 shrink-0 rounded-md object-cover" loading="lazy" />
                  ) : (
                    <span className="inline-flex w-9 h-9 shrink-0 items-center justify-center rounded-md border border-zinc-700 bg-zinc-800 p-1">
                      <img src={ARMOR_SLOT_ICONS[slot]} alt="" className="w-full h-full object-contain" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-zinc-100">
                      {t(label)} <span className="font-normal text-zinc-400">{Math.round(ITEM_DISTRIBUTION[slot] * 100)}%</span>
                    </div>
                    <div className="text-xs text-zinc-400">
                      {t(pieceRareza(piece, set.rareza))}
                      {upgrades > 0 && <> &middot; {t('Mejoras')}: {upgrades}</>}
                    </div>
                  </div>
                </div>
                <ArmorPieceSummary piece={piece} />
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end gap-2 border-t border-zinc-800 pt-3">
        {onDuplicate && <Button size="sm" variant="ghost" onClick={() => onDuplicate(set)}>{t('Duplicar')}</Button>}
        <Button size="sm" onClick={() => onEdit(set)}>{t('Editar')}</Button>
      </div>
    </div>
  );
}

function BonusBox({ title, bonuses, tone = 'sky' }: { title: string; bonuses: ArmorBonus[]; tone?: 'sky' | 'amber' }) {
  const t = useT();
  const box = tone === 'sky' ? 'border-sky-900/50 bg-sky-950/20' : 'border-amber-900/50 bg-amber-950/20';
  const text = tone === 'sky' ? 'text-sky-200' : 'text-amber-200';
  return (
    <div className={`rounded border px-3 py-2 ${box}`}>
      <div className="text-sm text-zinc-300">{title}</div>
      {bonuses.length === 0 ? (
        <p className="mt-1 text-sm text-zinc-500">{t('Sin bonus')}</p>
      ) : (
        <ul className="mt-1 space-y-0.5">
          {bonuses.map((b) => (
            <li key={b.type} className="flex justify-between gap-3 text-sm">
              <span className={text}><BonusIcon bonus={b.type} /> {bonusName(t(ARMOR_BONUS_LABELS[b.type]))}</span>
              <span className={`font-semibold tabular-nums ${text}`}>{bonusValue(ARMOR_BONUS_LABELS[b.type], b.value)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
