'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import type { TFunction } from '@/i18n/I18nProvider';
import { rich } from '@/i18n/I18nProvider';
import { JEWEL_SOURCES, jewelIcon, type JewelSource, type SourceJewel } from '@/data/craft-jewelry';
import { formatHms } from '@/data/upgrades';
import { JEWELRY_BONUS_LABELS } from '@/lib/engine/constants';
import { bonusName, bonusValue } from '@/lib/bonusDisplay';
import { BonusIcon } from '@/components/icons/StatIcons';
import { NEUTRAL_TONE, REALM, RecipeBox } from './BossWeapons';

const num = (n: number) => n.toLocaleString('es-AR');
const row = 'flex justify-between gap-3 text-sm';
const toneOf = (s: JewelSource) => (s.realm ? REALM[s.realm] : NEUTRAL_TONE);

/** Joyas de jefes, eventos y mercader. Los datos salen de craft-jewelry.ts, igual que las precargadas de /joyeria. */
export function JewelryCraft({ t }: { t: TFunction }) {
  const [id, setId] = useState(JEWEL_SOURCES[0].id);
  const source = JEWEL_SOURCES.find((s) => s.id === id)!;

  return (
    <>
      <nav className="flex flex-wrap gap-0.5 rounded-md border border-zinc-800 bg-zinc-900 p-0.5 sm:w-fit" aria-label={t('Dónde se consigue')}>
        {JEWEL_SOURCES.map((s) => (
          <button
            key={s.id}
            onClick={() => setId(s.id)}
            aria-pressed={s.id === id}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
              s.id === id ? toneOf(s).pill : 'text-zinc-300 hover:text-zinc-100'
            }`}
          >
            {s.realm && <span className={`h-2 w-2 rounded-full ${toneOf(s).dot}`} aria-hidden />}
            {t(s.name)}
          </button>
        ))}
      </nav>

      <Card>
        <p className="text-base text-zinc-200">{t(source.intro)}</p>
        <p className="mt-1.5 text-sm text-zinc-400">
          {rich(t, 'Ya están cargadas en {link} para usarlas en tu Build.', {
            link: <Link href="/joyeria" className="text-amber-300 underline-offset-2 hover:underline">{t('Joyería')}</Link>,
          })}
        </p>
      </Card>

      <div key={source.id} className="grid gap-3 sm:grid-cols-2">
        {source.jewels.map((j) => <JewelCard key={j.id} source={source} jewel={j} t={t} />)}
      </div>

      {source.namesCut && <p className="text-sm text-zinc-400">{t('Falta confirmar el nombre completo del Lingote de aleación especial y de la Esencia Nigromántica: la captura los corta.')}</p>}
    </>
  );
}

function JewelCard({ source, jewel: j, t }: { source: JewelSource; jewel: SourceJewel; t: TFunction }) {
  const tn = toneOf(source);
  return (
    <Card className={`flex flex-col ${tn.card}`}>
      <div className={`-mx-4 -mt-4 mb-3 h-1 rounded-t-[7px] ${tn.bar}`} aria-hidden />
      <div className="flex items-start gap-3">
        <img src={jewelIcon(j.id)} alt="" className="h-12 w-12 shrink-0 object-contain" loading="lazy" />
        <div className="min-w-0">
          {/* El nombre no se traduce, igual que en Joyería */}
          <h3 className={`text-base font-semibold leading-tight ${source.realm ? 'text-purple-200' : 'text-zinc-100'}`}>{j.nombre}</h3>
          <p className="mt-0.5 text-sm text-zinc-400">{t(j.slot === 'anillo' ? 'Anillo' : 'Amuleto')}</p>
        </div>
      </div>

      {j.description && <p className="mt-3 text-pretty text-sm italic text-zinc-400">{t(j.description)}</p>}

      <ul className="mt-3 space-y-1 border-t border-zinc-800 pt-2">
        {j.bonuses.map((b) => (
          <li key={b.type} className="flex justify-between gap-3 text-base">
            <span className="text-sky-200"><BonusIcon bonus={b.type} /> {bonusName(t(JEWELRY_BONUS_LABELS[b.type]))}</span>
            <span className="font-semibold tabular-nums text-sky-200">{bonusValue(JEWELRY_BONUS_LABELS[b.type], b.value)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 space-y-1 border-t border-zinc-800 pt-2">
        {j.itemLevel && <div className={row}><span className="text-zinc-400">{t('Ítem nivel')}</span><span className="tabular-nums text-zinc-100">{j.itemLevel}</span></div>}
        <div className={row}><span className="text-zinc-400">{t('Peso')}</span><span className="tabular-nums text-zinc-100">{j.weight} g</span></div>
        <div className={row}><span className="text-zinc-400">{t('Requiere nivel {n}', { n: j.reqLevel })}</span></div>
        {j.bound && <div className="text-sm text-orange-300">{t('Vinculado a la cuenta')}</div>}
        {j.gold && <div className={row}><span className="text-zinc-400">{t('Precio')}</span><span className="font-semibold tabular-nums text-yellow-200">{num(j.gold)} {t('oro')}</span></div>}
      </div>

      {j.recipe && j.craft && (
        <div className="mt-auto">
          <RecipeBox
            items={j.recipe}
            facts={[
              [t('Nivel de crafting'), j.craft.level],
              [t('Éxito'), `${j.craft.success}%`],
              [t('Tiempo'), formatHms(j.craft.seconds)],
              [t('Costo (M. Warmaster)'), num(j.craft.cost)],
            ]}
            t={t}
          />
        </div>
      )}
    </Card>
  );
}
