'use client';

import { Fragment, useState } from 'react';
import { Card } from '@/components/ui/Card';
import type { TFunction } from '@/i18n/I18nProvider';
import { DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import type { DamageTypeName } from '@/types/weapon';
import { BOSSES, RECIPE_FACTS, recipeFor, type Boss, type BossWeapon, type Realm, type RecipeItem } from '@/data/boss-weapons';
import { DRAGON_BOSSES } from '@/data/dragon-weapons';
import { REALM_BOSSES } from '@/data/realm-boss-weapons';
import { formatHms } from '@/data/upgrades';
import { DamageIcon } from '@/components/icons/StatIcons';
import { LabelWithIcon } from '@/components/ui/LabelWithIcon';
import { ItemIcon } from './ItemIcon';
import { isGameIcon } from '@/components/icons/WeaponIcon';

const num = (n: number) => n.toLocaleString('es-AR');

// Mismo criterio que el panel de armadura: físico naranja, mágico azul
const DAMAGE_COLOR: Record<DamageTypeName, string> = {
  cortante: 'text-orange-200',
  punzante: 'text-orange-200',
  aplastante: 'text-orange-200',
  fuego: 'text-red-400',
  hielo: 'text-sky-200',
  electrico: 'text-yellow-300',
};

export type Tone = { pill: string; dot: string; card: string; bar: string; icon: string };

// Color del reino del jefe: Ignis rojo, Syrtis verde, Alsius azul; neutro si no lo sabemos
export const REALM: Record<Realm, Tone> = {
  rojo: { pill: 'bg-red-900/30 text-red-400', dot: 'bg-red-500', card: 'border-red-900/60', bar: 'bg-red-500/80', icon: 'border-red-700/60 bg-red-900/25' },
  verde: { pill: 'bg-emerald-900/30 text-emerald-400', dot: 'bg-emerald-500', card: 'border-emerald-900/60', bar: 'bg-emerald-500/80', icon: 'border-emerald-700/60 bg-emerald-900/25' },
  azul: { pill: 'bg-sky-900/30 text-sky-400', dot: 'bg-sky-500', card: 'border-sky-900/60', bar: 'bg-sky-500/80', icon: 'border-sky-700/60 bg-sky-900/25' },
};
export const NEUTRAL_TONE: Tone = { pill: 'bg-amber-900/30 text-amber-300', dot: 'bg-zinc-500', card: '', bar: 'bg-zinc-600/80', icon: 'border-zinc-700 bg-zinc-800' };
const tone = (b: Boss) => (b.realm ? REALM[b.realm] : NEUTRAL_TONE);

type Category = { id: string; label: string; bosses: Boss[]; intro: (t: TFunction) => React.ReactNode };

const CATEGORIES: Category[] = [
  {
    id: 'superjefes',
    label: 'Superjefes',
    bosses: BOSSES,
    intro: (t) => (
      <>
        <p className="text-base text-zinc-200">
          {t('Cada superjefe de la zona de guerra suelta materiales propios. Con ellos se craftean 5 armas épicas por jefe, una para cada tipo de clase. Todas salen en calidad Maestre.')}
        </p>
        <dl className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2">
          <Fact label={t('Nivel de crafting')} value={RECIPE_FACTS.craftingLevel} />
          <Fact label={t('Probabilidad de éxito')} value={`${RECIPE_FACTS.success}%`} />
          <Fact label={t('Tiempo')} value={t('{h} h', { h: RECIPE_FACTS.hours })} />
          <Fact label={t('Experiencia')} value={RECIPE_FACTS.exp} />
          <Fact label={t('Costo (M. Warmaster)')} value={num(RECIPE_FACTS.cost)} />
        </dl>
      </>
    ),
  },
  {
    id: 'dragones',
    label: 'Dragones',
    bosses: DRAGON_BOSSES,
    intro: (t) => (
      <p className="text-base text-zinc-200">
        {t('Con el botín de cada dragón se craftean 4 armas épicas de nivel 60, todas con una ranura para gema. Las cuatro de un mismo dragón piden la misma receta y cuestan 50.000 Monedas Warmaster.')}
      </p>
    ),
  },
  {
    id: 'reino',
    label: 'Jefes de reino',
    bosses: REALM_BOSSES,
    intro: (t) => (
      <p className="text-base text-zinc-200">
        {t('Los jefes de reino dan armas de calidad Superior. Los de nivel 45 piden 1 hora de crafteo y 50.000 Monedas Warmaster; los de nivel 55, 2 horas y 80.000. La versión a dos manos lleva 5 lingotes más.')}
      </p>
    ),
  },
];

export function BossWeapons({ t }: { t: TFunction }) {
  const [catId, setCatId] = useState(CATEGORIES[0].id);
  const cat = CATEGORIES.find((c) => c.id === catId)!;

  return (
    <>
      <nav className="inline-flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5" aria-label={t('Tipo de jefe')}>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCatId(c.id)}
            aria-pressed={c.id === catId}
            className={`px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
              c.id === catId ? 'bg-amber-900/30 text-amber-300' : 'text-zinc-300 hover:text-zinc-100'
            }`}
          >
            {t(c.label)}
          </button>
        ))}
      </nav>

      {/* key: al cambiar de categoría vuelve al primer jefe */}
      <BossGroup key={cat.id} cat={cat} t={t} />
    </>
  );
}

function BossGroup({ cat, t }: { cat: Category; t: TFunction }) {
  const [bossId, setBossId] = useState(cat.bosses[0].id);
  const boss = cat.bosses.find((b) => b.id === bossId)!;
  const groups = [...new Set(cat.bosses.map((b) => b.group))];

  return (
    <>
      <Card>
        {cat.intro(t)}
        <p className="mt-1.5 text-sm text-zinc-400">
          {t('Abrí "Ver crafteo" en cada arma para ver qué pide. En violeta, el botín del jefe.')}
        </p>
      </Card>

      <nav className="flex flex-wrap items-center gap-2" aria-label={t('Jefe')}>
        {groups.map((g) => (
          <div key={g ?? '-'} className="flex items-center gap-1.5">
            {g && <span className="text-xs text-zinc-400">{t(g)}</span>}
            <div className="inline-flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5">
              {cat.bosses.filter((b) => b.group === g).map((b) => {
                const active = b.id === bossId;
                return (
                  <button
                    key={b.id}
                    onClick={() => setBossId(b.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
                      active ? tone(b).pill : 'text-zinc-300 hover:text-zinc-100'
                    }`}
                  >
                    {b.realm && <span className={`h-2 w-2 rounded-full ${tone(b).dot}`} aria-hidden />}
                    {b.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div key={boss.id} className="grid gap-3 sm:grid-cols-2">
        {boss.weapons.map((w) => (
          <WeaponCard key={w.name} boss={boss} weapon={w} t={t} />
        ))}
      </div>

      {cat.id === 'superjefes' && <p className="text-sm text-zinc-400">{t('Datos sacados de capturas del juego de Nayru.')}</p>}
    </>
  );
}

export function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded border border-zinc-800 bg-zinc-950/40 px-2 py-1.5">
      <dt className="text-xs text-zinc-400">{label}</dt>
      <dd className="text-base font-semibold text-zinc-100 tabular-nums">{value}</dd>
    </div>
  );
}

function WeaponCard({ boss, weapon: w, t }: { boss: Boss; weapon: BossWeapon; t: TFunction }) {
  const row = 'flex justify-between gap-3 text-sm';
  const tn = tone(boss);
  const rarity = w.rarity === undefined ? 'Épica' : w.rarity;
  const meta = [t(w.category), t(w.material), t(w.quality ?? 'Maestre'), rarity && t(rarity)].filter(Boolean);
  const craftFacts = w.craft
    ? [
        w.craft.level !== undefined && [t('Nivel de crafting'), w.craft.level],
        w.craft.success !== undefined && [t('Éxito'), `${w.craft.success}%`],
        w.craft.seconds !== undefined && [t('Tiempo'), formatHms(w.craft.seconds)],
        [t('Costo (M. Warmaster)'), num(w.craft.cost)],
      ].filter(Boolean) as [string, React.ReactNode][]
    : [];

  return (
    <Card className={tn.card}>
      <div className={`-mx-4 -mt-4 mb-3 h-1 rounded-t-[7px] ${tn.bar}`} aria-hidden />
      <div className={boss.render ? 'flex gap-3' : ''}>
      <div className="min-w-0 flex-1">
      <div className="flex items-start gap-3">
        {/* Las miniaturas del juego ya traen su marco; el ícono genérico va en el nuestro */}
        {isGameIcon(w.icon) ? (
          <img src={w.icon} alt="" className="shrink-0 w-10 h-10 object-contain" loading="lazy" />
        ) : (
          <span className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-md border p-1.5 ${tn.icon}`}>
            <img src={w.icon} alt="" className="w-full h-full object-contain" />
          </span>
        )}
        <div className="min-w-0">
          <h3 className={`text-base font-semibold leading-tight ${rarity ? 'text-purple-200' : 'text-zinc-100'}`}>{t(w.name)}</h3>
          <p className="text-sm text-zinc-400 mt-0.5">
            {meta.map((m, i) => <Fragment key={i}>{i > 0 && ' · '}{m}</Fragment>)}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <div className="text-sm text-zinc-400">{t('Daño')} (+{w.bcmt})</div>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {w.damage.map(([type, min, max]) => (
            <span key={type} className="inline-flex items-baseline gap-1 rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-sm">
              <span className={`inline-flex items-center gap-1 self-center ${DAMAGE_COLOR[type]}`}><DamageIcon type={type} />{t(DAMAGE_TYPE_LABELS[type])}</span>
              <b className="text-zinc-100 tabular-nums">{min === max ? min : `${min}–${max}`}</b>
              {w.damageUnsure && <span className="text-amber-300" title={t('La captura se lee mal: el mínimo puede ser otro.')}>*</span>}
            </span>
          ))}
        </div>
        {w.damageUnsure && (
          <p className="mt-1 text-xs text-zinc-400"><span className="text-amber-300">*</span> {t('La captura se lee mal: el mínimo puede ser otro.')}</p>
        )}
      </div>

      <div className="mt-3 space-y-1">
        <div className={row}><span className="text-zinc-400"><LabelWithIcon label="Velocidad de ataque" text={t('Velocidad de ataque')} /></span><span className="text-zinc-100">{t(w.speed)}</span></div>
        {w.range > 0 && <div className={row}><span className="text-zinc-400"><LabelWithIcon label="Rango" text={t('Rango')} /></span><span className="text-zinc-100 tabular-nums">{w.range}</span></div>}
        <div className={row}><span className="text-zinc-400">{t('Durabilidad')}</span><span className="text-zinc-100 tabular-nums">{w.durability}</span></div>
        <div className={row}><span className="text-zinc-400">{t('Peso')}</span><span className="text-zinc-100 tabular-nums">{w.weight} kg</span></div>
        <div className={row}><span className="text-zinc-400">{t('Ítem nivel')}</span><span className="text-zinc-100 tabular-nums">{w.itemLevel}</span></div>
        <div className={row}><span className="text-zinc-400">{t('Requiere')}</span><span className="text-red-200">{t('{clase} nivel {n}', { clase: t(w.requires), n: w.reqLevel ?? 55 })}</span></div>
      </div>

      <ul className="mt-3 border-t border-zinc-800 pt-2 space-y-0.5">
        {w.bonuses.map(([stat, val]) => (
          <li key={stat} className={row}>
            <span className="text-sky-200"><LabelWithIcon label={stat} text={t(stat)} /></span>
            <span className="text-sky-200 tabular-nums">{val}</span>
          </li>
        ))}
        {w.sockets ? (
          <li className={row}>
            <span className="text-zinc-300">{t('Ranura para gema')}</span>
            <span className="text-zinc-200 tabular-nums">{w.sockets}</span>
          </li>
        ) : null}
      </ul>
      </div>
      {boss.render && (
        <div className="flex w-16 shrink-0 items-center justify-center rounded-md border border-zinc-800 bg-gradient-to-b from-zinc-950 to-zinc-900 p-1.5 sm:w-20">
          <img src={boss.render} alt={t('Apariencia: {arma}', { arma: t(w.name) })} className="max-h-64 w-full object-contain" loading="lazy" />
        </div>
      )}
      </div>

      <RecipeBox items={recipeFor(boss, w)} facts={craftFacts} t={t} />
    </Card>
  );
}

/** "Ver crafteo": materiales y datos de la receta, plegados al pie de la tarjeta. */
export function RecipeBox({ items, facts, t }: { items: RecipeItem[]; facts: [string, React.ReactNode][]; t: TFunction }) {
  return (
    <details className="group mt-3 rounded border border-zinc-800 bg-zinc-950/40">
      <summary className="flex cursor-pointer select-none items-center justify-between px-2.5 py-1.5 text-sm font-medium text-amber-300 hover:text-amber-300 [&::-webkit-details-marker]:hidden">
        {t('Ver crafteo')}
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden>
          <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" />
        </svg>
      </summary>
      <div className="border-t border-zinc-800 px-2.5 py-2">
        <ul className="space-y-0.5">
          {items.map((it) => (
            <li key={it.name} className="flex justify-between gap-3 text-sm">
              <span className={`inline-flex items-center gap-1.5 ${it.loot ? 'text-purple-200' : 'text-zinc-200'}`}><ItemIcon name={it.name} />{t(it.name)}</span>
              <span className="text-zinc-100 tabular-nums">×{it.qty}</span>
            </li>
          ))}
        </ul>
        {facts.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 border-t border-zinc-800 pt-1.5 text-xs text-zinc-400">
            {facts.map(([k, v]) => (
              <span key={k}>{k}: <span className="text-zinc-200 tabular-nums">{v}</span></span>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
