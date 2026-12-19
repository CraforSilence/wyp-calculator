'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import type { TFunction } from '@/i18n/I18nProvider';
import {
  ARMOR_BONUS_LABELS, ARMOR_SLOT_ICONS, ARMOR_SLOT_LABELS, ARMOR_SLOT_LABEL_OVERRIDES, DAMAGE_TYPE_LABELS,
  MAGICAL_DAMAGE_TYPES, PHYSICAL_DAMAGE_TYPES,
} from '@/lib/engine/constants';
import { DEFAULT_ARMOR_SETS } from '@/data/default-armor';
import { QUALITY_STYLES } from '@/components/armor/ArmorPieceSummary';
import { BonusIcon, DamageIcon } from '@/components/icons/StatIcons';
import { signedValue } from '@/lib/bonusDisplay';
import { magnaniteIconBySubclase } from '@/lib/armorIcons';
import {
  MAGNANITE_FACTS, MAGNANITE_ITEM, MAGNANITE_SETS, formatCraftTime, type MagnaniteSet,
} from '@/data/magnanite-sets';

const money = (n: number) => n.toLocaleString('es-AR');

// Subclases con la misma receta, para avisarlo debajo de la tabla
const twinsOf = (set: MagnaniteSet) =>
  MAGNANITE_SETS.filter(
    (s) => s !== set && s.pieces.length === set.pieces.length &&
      s.pieces.every((pc, i) => pc.slot === set.pieces[i].slot && pc.ingots === set.pieces[i].ingots && pc.cost === set.pieces[i].cost),
  ).map((s) => s.subclase);

export function MagnaniteSets({ t }: { t: TFunction }) {
  const [sub, setSub] = useState(MAGNANITE_SETS[0].subclase);
  const set = MAGNANITE_SETS.find((s) => s.subclase === sub)!;
  return (
    <>
      <Card>
        <p className="text-base text-zinc-200">
          {t('Todas las piezas de Magnanita se craftean igual: 1 Kit de armadura básico y una cantidad de Lingotes de magnanita que depende de la pieza.')}
        </p>
        <dl className="mt-3 grid grid-cols-3 gap-2">
          <Fact label={t('Nivel de crafting')} value={MAGNANITE_FACTS.craftingLevel} />
          <Fact label={t('Probabilidad de éxito')} value={`${MAGNANITE_FACTS.success}%`} />
          <Fact label={t('Experiencia')} value={MAGNANITE_FACTS.exp} />
        </dl>
      </Card>

      <nav className="max-w-full overflow-x-auto" aria-label={t('Subclase')}>
        <div className="inline-flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5">
          {MAGNANITE_SETS.map((s) => {
            const active = s.subclase === sub;
            return (
              <button
                key={s.subclase}
                onClick={() => setSub(s.subclase)}
                aria-pressed={active}
                className={`whitespace-nowrap px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
                  active ? 'bg-amber-900/30 text-amber-300' : 'text-zinc-300 hover:text-zinc-100'
                }`}
              >
                {t(s.subclase)}
              </button>
            );
          })}
        </div>
      </nav>

      <SetCard key={set.subclase} set={set} t={t} />

      <Card title={t('Recetas y fundición')}>
        <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-300">
          <li>{t('Cada pieza necesita su receta. Se compran con Monedas Warmaster en los Vendedores Warmaster de la ciudad principal de cada reino.')}</li>
          <li>{t('Con un ítem premium se puede fundir una armadura de Magnanita para recuperar lingotes y magnanitas.')}</li>
        </ul>
      </Card>

      <p className="text-sm text-zinc-400">{t('Fundición: parche 1.35.13 (marzo de 2025). Recetas: parche 1.31.2.')}</p>
    </>
  );
}

function SetCard({ set, t }: { set: MagnaniteSet; t: TFunction }) {
  const armor = DEFAULT_ARMOR_SETS.find((a) => a.id === set.armorId)!;
  const chestSlot = set.pieces[0].slot;
  const chestIcon = magnaniteIconBySubclase(set.subclase, chestSlot);
  const chest = armor.pieces[chestSlot]!;
  const chestLabel = ARMOR_SLOT_LABEL_OVERRIDES[set.clase]?.[chestSlot] ?? ARMOR_SLOT_LABELS[chestSlot];
  const totals = set.pieces.reduce(
    (a, pc) => ({ ingots: a.ingots + pc.ingots, seconds: a.seconds + pc.seconds, cost: a.cost + pc.cost }),
    { ingots: 0, seconds: 0, cost: 0 },
  );
  const twins = twinsOf(set);
  const row = 'flex justify-between gap-3 text-sm';

  return (
    <Card>
      <div className="flex items-start gap-3">
        {chestIcon ? (
          <img src={chestIcon} alt="" className="shrink-0 w-10 h-10 rounded-md object-cover" />
        ) : (
          <span className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-md border border-amber-700/50 bg-amber-900/20 p-1.5">
            <img src={ARMOR_SLOT_ICONS[chestSlot]} alt="" className="w-full h-full object-contain" />
          </span>
        )}
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-amber-300 leading-tight">{t('Set de Magnanita de {sub}', { sub: t(set.subclase) })}</h3>
          <p className="text-sm text-zinc-400 mt-0.5">
            {t('{n} piezas', { n: set.pieces.length })} · {t('Artesano')}
          </p>
        </div>
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm text-zinc-400">{t('Armadura')}</span>
            <span className="text-xl font-bold text-zinc-100 tabular-nums">{chest.pba}</span>
            <span className="text-base font-semibold text-amber-300">(+{chest.bcmt})</span>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1">
            {[...PHYSICAL_DAMAGE_TYPES, ...MAGICAL_DAMAGE_TYPES].map((dt) => {
              const q = chest.protectionFactors[dt] || 'Normal';
              return (
                <span
                  key={dt}
                  title={`${t(DAMAGE_TYPE_LABELS[dt])}: ${t(q)}`}
                  className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-sm whitespace-nowrap ${QUALITY_STYLES[q]}`}
                >
                  <DamageIcon type={dt} />{t(q)}
                </span>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-zinc-400">{t('Iguales en todas las piezas del set.')}</p>
        </div>

        <div className="rounded border border-sky-900/50 bg-sky-950/20 px-3 py-2">
          <div className="text-sm text-zinc-300">{t('Con las {n} piezas del set equipadas:', { n: set.pieces.length })}</div>
          <ul className="mt-1 space-y-0.5">
            {armor.bonusConjunto.map((b) => (
              <li key={b.type} className={row}>
                <span className="text-sky-200"><BonusIcon bonus={b.type} /> {t(ARMOR_BONUS_LABELS[b.type])}</span>
                <span className="font-semibold text-sky-200 tabular-nums">{signedValue(b.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-3 border-t border-zinc-800 pt-2">
        <div className="mb-1 text-xs font-medium uppercase tracking-wide text-zinc-400">{t(chestLabel)}</div>
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          <div className={row}><span className="text-zinc-400">{t('Durabilidad')}</span><span className="text-zinc-100 tabular-nums">{set.chest.durability}</span></div>
          <div className={row}><span className="text-zinc-400">{t('Peso')}</span><span className="text-zinc-100 tabular-nums">{set.chest.weight} kg</span></div>
          <div className={row}><span className="text-zinc-400">{t('Ítem nivel')}</span><span className="text-zinc-100 tabular-nums">{set.chest.itemLevel}</span></div>
          <div className={row}><span className="text-zinc-400">{t('Mejoras')}</span><span className="text-zinc-100 tabular-nums">{set.chest.upgrades}</span></div>
          <div className={row}><span className="text-zinc-400">{t('Requiere')}</span><span className="text-red-200">{t('{clase} nivel {n}', { clase: t(set.subclase), n: MAGNANITE_ITEM.requiredLevel })}</span></div>
          <div className={row}><span className="text-zinc-400">{t('Pintable en canal')}</span><span className="text-zinc-100">{MAGNANITE_ITEM.paintChannels}</span></div>
        </div>
        <p className="mt-1.5 text-sm text-orange-300/80">{t('Vinculado a cuenta')}</p>
      </div>

      <details className="group mt-3 rounded border border-zinc-800 bg-zinc-950/40">
        <summary className="flex cursor-pointer select-none items-center justify-between px-2.5 py-1.5 text-sm font-medium text-amber-300 hover:text-amber-300 [&::-webkit-details-marker]:hidden">
          <span>{t('Ver crafteo')} <span className="text-zinc-400 font-normal">· {t('{n} lingotes', { n: totals.ingots })}</span></span>
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden>
            <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" />
          </svg>
        </summary>
        <div className="border-t border-zinc-800 px-2.5 py-2">
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full text-base">
              <thead>
                <tr className="border-b border-zinc-800 text-sm text-zinc-400">
                  <th className="px-2 py-1.5 text-left font-medium">{t('Pieza')}</th>
                  <th className="px-2 py-1.5 text-right font-medium">{t('Lingotes')}</th>
                  <th className="px-2 py-1.5 text-right font-medium whitespace-nowrap">{t('Tiempo')}</th>
                  <th className="px-2 py-1.5 text-right font-medium whitespace-nowrap">{t('Costo (M. Warmaster)')}</th>
                </tr>
              </thead>
              <tbody>
                {set.pieces.map((pc) => {
                  const label = ARMOR_SLOT_LABEL_OVERRIDES[set.clase]?.[pc.slot] ?? ARMOR_SLOT_LABELS[pc.slot];
                  const pieceIcon = magnaniteIconBySubclase(set.subclase, pc.slot);
                  return (
                    <tr key={pc.slot} className="border-b border-zinc-800/60">
                      <td className="px-2 py-1.5">
                        <span className="flex items-center gap-2 text-zinc-100">
                          {pieceIcon ? (
                            <img src={pieceIcon} alt="" className="h-8 w-8 shrink-0 rounded object-cover" loading="lazy" />
                          ) : (
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-zinc-700 bg-zinc-800 p-0.5">
                              <img src={ARMOR_SLOT_ICONS[pc.slot]} alt="" className="h-full w-full object-contain" />
                            </span>
                          )}
                          {t(label)}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-right tabular-nums text-zinc-100">{pc.ingots}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums text-zinc-200 whitespace-nowrap">{formatCraftTime(pc.seconds)}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums text-zinc-100 whitespace-nowrap">{money(pc.cost)}</td>
                    </tr>
                  );
                })}
                <tr className="font-semibold">
                  <td className="px-2 py-2 text-zinc-200">{t('Set completo')}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-amber-300">{totals.ingots}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-amber-300 whitespace-nowrap">{formatCraftTime(totals.seconds)}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-amber-300 whitespace-nowrap">{money(totals.cost)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-zinc-400">
            {t('Cada pieza lleva además 1 Kit de armadura básico ({n} en total).', { n: set.pieces.length })}
          </p>
          {twins.length > 0 && (
            <p className="mt-1 text-sm text-zinc-400">
              {t('Misma receta que {subs}.', { subs: twins.map((x) => t(x)).reduce((a, b) => t('{a} y {b}', { a, b })) })}
            </p>
          )}
        </div>
      </details>
    </Card>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded border border-zinc-800 bg-zinc-950/40 px-2 py-1.5">
      <dt className="text-xs text-zinc-400">{label}</dt>
      <dd className="text-base font-semibold text-zinc-100 tabular-nums">{value}</dd>
    </div>
  );
}
