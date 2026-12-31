'use client';

import { useEffect, useRef, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { IconSelect } from '@/components/ui/IconSelect';
import { useT } from '@/i18n/I18nProvider';
import type { Subclase } from '@/types/character';
import { JEWEL_CATEGORIES, JEWEL_SOURCES } from '@/data/craft-jewelry';
import { SUPERBOSSES, type Realm, type SuperbossId } from '@/data/superbosses';
import { BossArmorSets } from './BossArmorSets';
import { BossWeapons, NEUTRAL_TONE, REALM, WEAPON_CATEGORIES } from './BossWeapons';
import { JewelryCraft } from './JewelryCraft';
import { MagnaniteSets } from './MagnaniteSets';

// Armas, armaduras y joyería que se craftean. Se navega en dos pasos: qué tipo de equipo (arriba) y de quién sale
// (índice al costado; en pantallas chicas, un desplegable). Todo lo elegible está en GEAR.

type KindId = 'armas' | 'armaduras' | 'joyeria';
type Source = { id: string; name: string; realm?: Realm; detail?: string };
type Group = { label: string; sources: Source[] };
type Kind = { id: KindId; label: string; icon: string; title: string; groups: Group[] };

const categoryOf = (id: string) => JEWEL_CATEGORIES.find((c) => c.id === id)!;
/** Las joyas que no son de superjefes se nombran por su categoría, como en /joyeria. */
const jewels = (...ids: string[]): Source[] => ids.map((id) => {
  const cat = categoryOf(JEWEL_SOURCES.find((s) => s.id === id)!.category);
  return { id, name: cat.label, detail: cat.detail };
});

// El mismo orden en los tres tipos
const SUPERBOSS_ORDER: SuperbossId[] = ['daen', 'evendim', 'thorkul'];

const GEAR: Kind[] = [
  {
    id: 'armas', label: 'Armas', icon: '/icons/arma.svg', title: 'Armas de {origen}',
    groups: WEAPON_CATEGORIES.flatMap((c) => [...new Set(c.bosses.map((b) => b.group))].map((g) => ({
      label: g ? `${c.label} · ${g}` : c.label,
      sources: c.bosses.filter((b) => b.group === g).map(({ id, name, realm }) => ({ id, name, realm })),
    }))),
  },
  {
    id: 'armaduras', label: 'Armaduras', icon: '/icons/pechera.svg', title: 'Armadura de {origen}',
    groups: [
      { label: 'Superjefes', sources: SUPERBOSS_ORDER.map((id) => ({ id, name: SUPERBOSSES[id].name, realm: SUPERBOSSES[id].realm })) },
      { label: 'Warmaster', sources: [{ id: 'magnanita', name: 'Magnanita' }] },
    ],
  },
  {
    id: 'joyeria', label: 'Joyería', icon: '/icons/anillo.svg', title: 'Joyas de {origen}',
    groups: [
      { label: 'Superjefes', sources: JEWEL_SOURCES.filter((s) => s.category === 'epicos').map(({ id, name, realm }) => ({ id, name, realm })) },
      { label: 'Jefes y eventos', sources: jewels('vare', 'momo', 'aquantis', 'supremus') },
      { label: 'Se compran', sources: jewels('mercader') },
    ],
  },
];

const sourcesOf = (kind: Kind) => kind.groups.flatMap((g) => g.sources);

// Links de cuando la página tenía una pestaña por tema
const OLD_HASH: Record<string, string> = { jefes: 'armas', superjefes: 'armaduras', magnanita: 'armaduras/magnanita' };

/** "#armas/thorkul" → tipo y origen. Lo que falte o no exista cae en el primero. */
function parseHash(hash: string): { kind: Kind; source: Source } {
  const raw = hash.replace(/^#/, '');
  const [kindId, sourceId] = (OLD_HASH[raw] ?? raw).split('/');
  const kind = GEAR.find((k) => k.id === kindId) ?? GEAR[0];
  const all = sourcesOf(kind);
  return { kind, source: all.find((s) => s.id === sourceId) ?? all[0] };
}

const dot = (s: Source) => <span className={`block h-2 w-2 shrink-0 rounded-full ${s.realm ? REALM[s.realm].dot : NEUTRAL_TONE.dot}`} aria-hidden />;

export function GearGuide() {
  const t = useT();
  const [{ kind, source }, setPlace] = useState(() => parseHash(''));
  const [sub, setSub] = useState<Subclase>('Caballero');
  const contentRef = useRef<HTMLElement>(null);

  // El hash se lee recién en el cliente; también sigue los botones atrás/adelante
  useEffect(() => {
    const sync = () => setPlace(parseHash(window.location.hash));
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // Al cambiar de tipo sigue en el mismo jefe, si también tiene algo de ese tipo
  const go = (kindId: string, sourceId: string) => {
    const next = parseHash(`${kindId}/${sourceId}`);
    setPlace(next);
    history.replaceState(null, '', `#${next.kind.id}/${next.source.id}`);
    // Si estaba más abajo, vuelve al principio de lo que eligió
    const el = contentRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  };

  // "Jefes de reino · Nivel 45" se traduce por partes
  const groupLabel = (g: Group) => g.label.split(' · ').map((x) => t(x)).join(' · ');

  return (
    <div>
      <PageHeader
        title={t('Armas, armaduras y joyería')}
        description={t('Qué pide cada arma, armadura y joya que se craftea, con sus datos.')}
      />

      <nav className="mb-5 grid grid-cols-3 border-b border-zinc-800 sm:flex sm:gap-2" aria-label={t('Qué querés craftear')}>
        {GEAR.map((k) => {
          const active = k.id === kind.id;
          return (
            <button
              key={k.id}
              onClick={() => go(k.id, source.id)}
              aria-pressed={active}
              className={`-mb-px flex flex-col items-center justify-center gap-1 border-b-2 px-2 pb-2.5 pt-1 text-sm font-semibold transition-colors cursor-pointer sm:flex-row sm:gap-2 sm:px-4 sm:text-lg ${
                active ? 'border-amber-500 text-amber-300' : 'border-transparent text-zinc-300 hover:border-zinc-600 hover:text-zinc-100'
              }`}
            >
              <img src={k.icon} alt="" className="h-7 w-7 object-contain" />
              {t(k.label)}
            </button>
          );
        })}
      </nav>

      <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="mb-4 lg:hidden">
          <IconSelect
            label={t('De dónde sale')}
            value={source.id}
            onChange={(id) => go(kind.id, id)}
            options={kind.groups.flatMap((g) => g.sources.map((s) => ({ value: s.id, label: s.detail ? `${t(s.name)} (${t(s.detail)})` : s.name, group: groupLabel(g) })))}
            renderIcon={(id) => { const s = sourcesOf(kind).find((x) => x.id === id); return s ? <span className="flex items-center">{dot(s)}</span> : null; }}
            className="w-full"
          />
        </div>

        <nav className="sticky top-20 hidden space-y-4 lg:block" aria-label={t('De dónde sale')}>
          {kind.groups.map((g) => (
            <div key={g.label}>
              <h2 className="mb-1 px-3 text-sm font-medium text-zinc-400">{groupLabel(g)}</h2>
              <ul>
                {g.sources.map((s) => {
                  const active = s.id === source.id;
                  return (
                    <li key={s.id}>
                      <button
                        onClick={() => go(kind.id, s.id)}
                        aria-current={active || undefined}
                        className={`flex w-full items-baseline gap-2 rounded-md px-3 py-1.5 text-left text-base transition-colors cursor-pointer ${
                          active ? 'bg-zinc-800 font-semibold text-zinc-50' : 'text-zinc-300 hover:bg-zinc-900 hover:text-zinc-100'
                        }`}
                      >
                        <span className="self-center">{dot(s)}</span>
                        <span className="min-w-0">
                          {t(s.name)}
                          {s.detail && <span className="block text-xs font-normal text-zinc-400">{t(s.detail)}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <section ref={contentRef} className="min-w-0 scroll-mt-20 space-y-3">
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-zinc-100">
            {dot(source)}
            {t(kind.title, { origen: t(source.name) })}
          </h2>
          {kind.id === 'armas' && <BossWeapons key={source.id} bossId={source.id} t={t} />}
          {kind.id === 'armaduras' && (source.id === 'magnanita'
            ? <MagnaniteSets sub={sub} onSub={setSub} t={t} />
            : <BossArmorSets key={source.id} bossId={source.id} sub={sub} onSub={setSub} t={t} />)}
          {kind.id === 'joyeria' && <JewelryCraft key={source.id} sourceId={source.id} t={t} />}
        </section>
      </div>
    </div>
  );
}
