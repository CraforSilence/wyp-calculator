'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import type { TFunction } from '@/i18n/I18nProvider';
import type { Clase } from '@/types/character';
import type { ArmorBonus, ArmorPiece } from '@/types/armor';
import {
  ARMOR_BONUS_LABELS, ARMOR_SLOT_ICONS, ARMOR_SLOT_LABELS, ARMOR_SLOT_LABEL_OVERRIDES, DAMAGE_TYPE_LABELS, MAGICAL_DAMAGE_TYPES, PHYSICAL_DAMAGE_TYPES, maxArmorUpgrades,
} from '@/lib/engine/constants';
import { DEFAULT_ARMOR_SETS } from '@/data/default-armor';
import type { RecipeItem } from '@/data/boss-weapons';
import { SUPERBOSSES, type SuperbossId } from '@/data/superbosses';
import {
  BOSS_ARMOR, BOSS_ARMOR_FACTS, bossArmorItems, bossArmorPieces, bossArmorRecipe,
  type BossArmorBoss, type BossArmorPiece, type BossArrow,
} from '@/data/boss-armor-sets';
import { formatHms } from '@/data/upgrades';
import { QUALITY_STYLES } from '@/components/armor/ArmorPieceSummary';
import { BonusIcon, DamageIcon } from '@/components/icons/StatIcons';
import { LabelWithIcon, DAMAGE_TEXT_COLOR } from '@/components/ui/LabelWithIcon';
import { signedValue } from '@/lib/bonusDisplay';
import { armorPieceIcon } from '@/lib/armorIcons';
import { ItemIcon } from './ItemIcon';
import { Fact, REALM, type Tone } from './BossWeapons';

const num = (n: number) => n.toLocaleString('es-AR');
const weight = (g: number) => (g >= 1000 ? `${num(g / 1000)} kg` : `${num(g)} g`);
const row = 'flex justify-between gap-3 text-sm';

const CLASES: Clase[] = ['Guerrero', 'Arquero', 'Mago'];

/** Set precargado del que salen los stats: el de Caballero trae el escudo; las dos subclases comparten piezas. */
const SUBCLASES: Record<Clase, [string, string]> = {
  Guerrero: ['Caballero', 'Bárbaro'],
  Arquero: ['Cazador', 'Tirador'],
  Mago: ['Conjurador', 'Brujo'],
};
const SUB_ID: Record<string, string> = {
  Caballero: 'caballero', Bárbaro: 'barbaro', Cazador: 'cazador', Tirador: 'tirador', Conjurador: 'conjurador', Brujo: 'brujo',
};
function armorSet(bossId: string, sub: string) {
  const set = DEFAULT_ARMOR_SETS.find((s) => s.id === `${bossId}-${SUB_ID[sub]}`);
  if (!set) throw new Error(`Falta el set precargado ${bossId}-${sub}`);
  return set;
}

const toneOf = (bossId: SuperbossId): Tone => REALM[SUPERBOSSES[bossId].realm];
const nameOf = (bossId: SuperbossId) => SUPERBOSSES[bossId].name;

/** Bonus de la pieza como en el tooltip del juego. */
function pieceBonus(b: ArmorBonus): [string, string] {
  switch (b.type) {
    case 'fuerza': case 'constitucion': case 'destreza': case 'inteligencia': return ['Atributo de subclase', `+${b.value}`];
    case 'velocidadAtaque': return ['Velocidad de ataque', `+${b.value}%`];
    case 'velocidadIncantacion': return ['Velocidad de invocación', `+${b.value}%`];
    case 'reduccionMelee': return ['Daño melee recibido', `-${b.value}%`];
    case 'bloqueo': return ['Bloqueo', `+${b.value}`];
    default: return [ARMOR_BONUS_LABELS[b.type], signedValue(b.value)];
  }
}

export function BossArmorSets({ t }: { t: TFunction }) {
  const [bossId, setBossId] = useState(BOSS_ARMOR[0].id);
  const [clase, setClase] = useState<Clase>('Guerrero');
  const boss = BOSS_ARMOR.find((b) => b.id === bossId)!;

  return (
    <>
      <Card>
        <p className="text-base text-zinc-200">
          {t('Con el botín de cada superjefe también se craftea su set de armadura épico: 6 piezas de guerrero (con el escudo del Caballero), 5 de arquero y 4 de mago. Los tres sets traen las mismas piezas y recetas; cambian el botín y las protecciones, cada uno Excelente en el elemento de su jefe.')}
        </p>
        <dl className="mt-3 grid grid-cols-3 gap-2">
          <Fact label={t('Nivel de crafting')} value={BOSS_ARMOR_FACTS.craftingLevel} />
          <Fact label={t('Probabilidad de éxito')} value={`${BOSS_ARMOR_FACTS.success}%`} />
          <Fact label={t('Experiencia')} value={BOSS_ARMOR_FACTS.exp} />
        </dl>
        <p className="mt-1.5 text-sm text-zinc-400">
          {t('Abrí "Ver crafteo" en cada pieza para ver qué pide. En violeta, el botín del jefe.')}
        </p>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <nav className="inline-flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5" aria-label={t('Jefe')}>
          {BOSS_ARMOR.map((b) => {
            const active = b.id === bossId;
            const tn = toneOf(b.id);
            return (
              <button
                key={b.id}
                onClick={() => setBossId(b.id)}
                aria-pressed={active}
                className={`flex items-center gap-1.5 px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
                  active ? tn.pill : 'text-zinc-300 hover:text-zinc-100'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${tn.dot}`} aria-hidden />
                {nameOf(b.id)}
              </button>
            );
          })}
        </nav>
        <nav className="inline-flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5" aria-label={t('Clase')}>
          {CLASES.map((c) => (
            <button
              key={c}
              onClick={() => setClase(c)}
              aria-pressed={c === clase}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
                c === clase ? 'bg-amber-900/30 text-amber-300' : 'text-zinc-300 hover:text-zinc-100'
              }`}
            >
              {t(c)}
            </button>
          ))}
        </nav>
      </div>

      <SetSummary key={`${boss.id}-${clase}`} boss={boss} clase={clase} t={t} />

      <div className="grid gap-3 sm:grid-cols-2">
        {bossArmorPieces(boss, clase).map((p) => (
          <PieceCard key={p.slot} boss={boss} clase={clase} piece={p} t={t} />
        ))}
        {clase === 'Arquero' && boss.arrow && <ArrowCard boss={boss} arrow={boss.arrow} t={t} />}
      </div>

      <p className="text-sm text-zinc-400">{t('Datos sacados de capturas del juego (diciembre de 2026).')}</p>
    </>
  );
}

/** Protecciones, bonus de conjunto y lo que cuesta el set entero. */
function SetSummary({ boss, clase, t }: { boss: BossArmorBoss; clase: Clase; t: TFunction }) {
  const subs = SUBCLASES[clase];
  const main = armorSet(boss.id, subs[0]);
  const first = Object.values(main.pieces)[0] as ArmorPiece;
  // Piezas con otra armadura que la del resumen (ej. el sombrero de Daen-Rha, 235): se aclaran debajo
  const odd = (Object.values(main.pieces) as ArmorPiece[]).filter((p) => p.pba !== first.pba);
  // El set completo son las piezas de las dos subclases; el escudo del Caballero va aparte
  const pieces = bossArmorPieces(boss, clase).filter((p) => p.slot !== 'escudo');
  const recipes = pieces.map((p) => bossArmorRecipe(clase, p.slot));
  const totals = new Map<string, RecipeItem>();
  for (const r of recipes) {
    for (const it of bossArmorItems(boss.id, r)) {
      const prev = totals.get(it.name);
      totals.set(it.name, { ...it, qty: (prev?.qty ?? 0) + it.qty });
    }
  }
  const seconds = recipes.reduce((a, r) => a + r.seconds, 0);
  const cost = recipes.reduce((a, r) => a + r.cost, 0);

  return (
    <Card className={toneOf(boss.id).card}>
      <div className={boss.render ? 'flex gap-3 sm:gap-4' : ''}>
      <div className="min-w-0 flex-1">
      <h3 className="text-base font-semibold text-purple-200">{t('Set {jefe} de {clase}', { jefe: nameOf(boss.id), clase: t(clase) })}</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          {/* Como en los sets de Magnanita: físicos en la primera fila, mágicos en la segunda */}
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm text-zinc-400">{t('Armadura')}</span>
            <span className="text-xl font-bold text-zinc-100 tabular-nums">{first.pba}</span>
            <span className="text-base font-semibold text-amber-300">(+{first.bcmt})</span>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1">
            {[...PHYSICAL_DAMAGE_TYPES, ...MAGICAL_DAMAGE_TYPES].map((dt) => {
              const q = first.protectionFactors[dt] || 'Normal';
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
          <p className="mt-1.5 text-xs text-zinc-400">
            {t('Iguales en todas las piezas del set.')}
            {odd.map((p) => (
              <span key={p.slot}> {t('{pieza}: {n} de armadura.', { pieza: t(ARMOR_SLOT_LABEL_OVERRIDES[clase]?.[p.slot] ?? ARMOR_SLOT_LABELS[p.slot]), n: p.pba })}</span>
            ))}
          </p>
        </div>

        <div className="space-y-2">
          {subs.map((sub) => (
            <div key={sub} className="rounded border border-sky-900/50 bg-sky-950/20 px-3 py-2">
              <div className="text-sm text-zinc-300">{t('{sub}, con el set completo:', { sub: t(sub) })}</div>
              <ul className="mt-1 space-y-0.5">
                {armorSet(boss.id, sub).bonusConjunto.map((b) => (
                  <li key={b.type} className={row}>
                    <span className="text-sky-200"><BonusIcon bonus={b.type} /> {t(ARMOR_BONUS_LABELS[b.type])}</span>
                    <span className="font-semibold text-sky-200 tabular-nums">{signedValue(b.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-xs text-zinc-400">{t('Bonus de conjunto de la versión de prueba con los cambios confirmados; el Resistir -5% de Daen-Rha y Evendim falta confirmar.')}</p>
        </div>
      </div>
      </div>
      {boss.render && (
        <div className="flex w-24 shrink-0 items-center justify-center rounded-md border border-zinc-800 bg-gradient-to-b from-zinc-950 to-zinc-900 p-1.5 sm:w-36">
          <img src={boss.render} alt={t('Apariencia: {arma}', { arma: t('Set {jefe}', { jefe: nameOf(boss.id) }) })} className="max-h-72 w-full object-contain" loading="lazy" />
        </div>
      )}
      </div>

      <details className="group mt-3 rounded border border-zinc-800 bg-zinc-950/40">
        <summary className="flex cursor-pointer select-none items-center justify-between px-2.5 py-1.5 text-sm font-medium text-amber-300 [&::-webkit-details-marker]:hidden">
          <span>{t('Materiales del set completo')} <span className="text-zinc-400 font-normal">· {t('{n} piezas', { n: pieces.length })}</span></span>
          <Chevron />
        </summary>
        <div className="border-t border-zinc-800 px-2.5 py-2">
          <RecipeList items={[...totals.values()]} t={t} />
          <CraftFacts seconds={seconds} cost={cost} t={t} />
          {clase === 'Guerrero' && (
            <p className="mt-1.5 text-sm text-zinc-400">{t('Sin el escudo, que solo usa el Caballero.')}</p>
          )}
        </div>
      </details>
    </Card>
  );
}

function PieceCard({ boss, clase, piece: p, t }: { boss: BossArmorBoss; clase: Clase; piece: BossArmorPiece; t: TFunction }) {
  const tn = toneOf(boss.id);
  const set = armorSet(boss.id, SUBCLASES[clase][0]);
  const stats = set.pieces[p.slot]!;
  const recipe = bossArmorRecipe(clase, p.slot);
  const material = clase === 'Mago' ? 'Tela fina' : 'Acero fino';
  const upgrades = maxArmorUpgrades(set.familia, clase, p.slot);

  return (
    <Card className={tn.card}>
      <div className={`-mx-4 -mt-4 mb-3 h-1 rounded-t-[7px] ${tn.bar}`} aria-hidden />
      <Header icon={armorPieceIcon(set.id, p.slot) ?? ARMOR_SLOT_ICONS[p.slot]} tone={tn} name={t('{pieza} de {jefe}', { pieza: t(p.name), jefe: nameOf(boss.id) })}
        meta={`${t(material)} · ${t('Gran')} · ${t('Épica')}`} />

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-sm text-zinc-400">{t('Armadura')}</span>
        <span className="text-xl font-bold text-zinc-100 tabular-nums">{stats.pba}</span>
        <span className="text-base font-semibold text-amber-300">(+{stats.bcmt})</span>
      </div>

      <div className="mt-2 space-y-1">
        <div className={row}><span className="text-zinc-400">{t('Durabilidad')}</span><span className="text-zinc-100 tabular-nums">{p.durability}</span></div>
        <div className={row}><span className="text-zinc-400">{t('Peso')}</span><span className="text-zinc-100 tabular-nums">{weight(p.weight)}</span></div>
        <div className={row}><span className="text-zinc-400">{t('Ítem nivel')}</span><span className="text-zinc-100 tabular-nums">{p.itemLevel}</span></div>
        {upgrades > 0 && <div className={row}><span className="text-zinc-400">{t('Mejoras')}</span><span className="text-zinc-100 tabular-nums">{upgrades}</span></div>}
        <div className={row}><span className="text-zinc-400">{t('Requiere')}</span><span className="text-red-200">{t('{clase} nivel {n}', { clase: t(p.requires), n: 55 })}</span></div>
      </div>

      <ul className="mt-3 border-t border-zinc-800 pt-2 space-y-0.5">
        {stats.bonuses.map((b) => {
          const [label, val] = pieceBonus(b);
          return (
            <li key={b.type} className={row}>
              <span className="text-sky-200"><BonusIcon bonus={b.type} /> {t(label)}</span>
              <span className="text-sky-200 tabular-nums">{val}</span>
            </li>
          );
        })}
      </ul>

      <Recipe boss={boss} recipe={recipe} t={t} />
    </Card>
  );
}

function ArrowCard({ boss, arrow: a, t }: { boss: BossArmorBoss; arrow: BossArrow; t: TFunction }) {
  const tn = toneOf(boss.id);
  return (
    <Card className={tn.card}>
      <div className={`-mx-4 -mt-4 mb-3 h-1 rounded-t-[7px] ${tn.bar}`} aria-hidden />
      <Header icon={a.icon ?? '/icons/flechas.svg'} tone={tn} name={t(a.name)} meta={`${t('Flechas')} · ${t('Acero fino')} · ${t(a.quality)} · ${t('Épica')}`} />

      <div className="mt-3">
        <div className="text-sm text-zinc-400">{t('Daño')}</div>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {a.damage.map(([type, min, max]) => (
            <span key={type} className="inline-flex items-baseline gap-1 rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-sm">
              <span className={`inline-flex items-center gap-1 self-center ${DAMAGE_TEXT_COLOR[type]}`}><DamageIcon type={type} />{t(DAMAGE_TYPE_LABELS[type])}</span>
              <b className="text-zinc-100 tabular-nums">{min}–{max}</b>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-1">
        <div className={row}><span className="text-zinc-400">{t('Peso')}</span><span className="text-zinc-100 tabular-nums">{weight(a.weight)}</span></div>
        <div className={row}><span className="text-zinc-400">{t('Ítem nivel')}</span><span className="text-zinc-100 tabular-nums">{a.itemLevel}</span></div>
        <div className={row}><span className="text-zinc-400">{t('Requiere')}</span><span className="text-red-200">{t('{clase} nivel {n}', { clase: t('Arquero'), n: 55 })}</span></div>
      </div>

      <ul className="mt-3 border-t border-zinc-800 pt-2 space-y-0.5">
        {a.bonuses.map(([stat, val]) => (
          <li key={stat} className={row}>
            <span className="text-sky-200"><LabelWithIcon label={stat} text={t(stat)} /></span>
            <span className="text-sky-200 tabular-nums">{val}</span>
          </li>
        ))}
      </ul>

      <Recipe boss={boss} recipe={bossArmorRecipe('Arquero', 'flecha')} t={t} />
    </Card>
  );
}

/** Las miniaturas del juego (.webp) ya traen su fondo; el ícono genérico va en nuestro recuadro. */
function Header({ icon, tone, name, meta }: { icon: string; tone: Tone; name: string; meta: string }) {
  const game = icon.includes('.webp');
  return (
    <div className="flex items-start gap-3">
      {game ? (
        <img src={icon} alt="" className="shrink-0 w-10 h-10 rounded-md object-cover" loading="lazy" />
      ) : (
        <span className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-md border p-1.5 ${tone.icon}`}>
          <img src={icon} alt="" className="w-full h-full object-contain" />
        </span>
      )}
      <div className="min-w-0">
        <h3 className="text-base font-semibold leading-tight text-purple-200">{name}</h3>
        <p className="text-sm text-zinc-400 mt-0.5">{meta}</p>
      </div>
    </div>
  );
}

function Recipe({ boss, recipe, t }: { boss: BossArmorBoss; recipe: ReturnType<typeof bossArmorRecipe>; t: TFunction }) {
  return (
    <details className="group mt-3 rounded border border-zinc-800 bg-zinc-950/40">
      <summary className="flex cursor-pointer select-none items-center justify-between px-2.5 py-1.5 text-sm font-medium text-amber-300 [&::-webkit-details-marker]:hidden">
        {t('Ver crafteo')}
        <Chevron />
      </summary>
      <div className="border-t border-zinc-800 px-2.5 py-2">
        <RecipeList items={bossArmorItems(boss.id, recipe)} t={t} />
        <CraftFacts seconds={recipe.seconds} cost={recipe.cost} t={t} />
      </div>
    </details>
  );
}

function RecipeList({ items, t }: { items: RecipeItem[]; t: TFunction }) {
  return (
    <ul className="space-y-0.5">
      {items.map((it) => (
        <li key={it.name} className={row}>
          <span className={`inline-flex items-center gap-1.5 ${it.loot ? 'text-purple-200' : 'text-zinc-200'}`}><ItemIcon name={it.name} />{t(it.name)}</span>
          <span className="text-zinc-100 tabular-nums">×{num(it.qty)}</span>
        </li>
      ))}
    </ul>
  );
}

function CraftFacts({ seconds, cost, t }: { seconds: number; cost: number; t: TFunction }) {
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 border-t border-zinc-800 pt-1.5 text-xs text-zinc-400">
      <span>{t('Tiempo')}: <span className="text-zinc-200 tabular-nums">{formatHms(seconds)}</span></span>
      <span>{t('Costo (M. Warmaster)')}: <span className="text-zinc-200 tabular-nums">{num(cost)}</span></span>
    </div>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden>
      <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" />
    </svg>
  );
}
