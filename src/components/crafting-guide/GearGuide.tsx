'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { useT } from '@/i18n/I18nProvider';
import type { Subclase } from '@/types/character';
import { JEWEL_CATEGORIES, JEWEL_SOURCES } from '@/data/craft-jewelry';
import { SUPERBOSSES, type Realm, type SuperbossId } from '@/data/superbosses';
import { BossArmorSets } from './BossArmorSets';
import { BossWeapons, NEUTRAL_TONE, REALM, WEAPON_CATEGORIES } from './BossWeapons';
import { CraftNav, entriesOf, useCraftPlace, type NavEntry, type NavKind } from './CraftNav';
import { JewelryCraft } from './JewelryCraft';
import { MagnaniteSets } from './MagnaniteSets';

// Armas, armaduras y joyería que se craftean: qué tipo de equipo y de quién sale (CraftNav). Todo lo elegible está en GEAR.

type Source = NavEntry & { realm?: Realm };
type Kind = Omit<NavKind, 'groups'> & { title: string; groups: { label: string; entries: Source[] }[] };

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
      entries: c.bosses.filter((b) => b.group === g).map(({ id, name, realm }) => ({ id, name, realm })),
    }))),
  },
  {
    id: 'armaduras', label: 'Armaduras', icon: '/icons/pechera.svg', title: 'Armadura de {origen}',
    groups: [
      { label: 'Superjefes', entries: SUPERBOSS_ORDER.map((id) => ({ id, name: SUPERBOSSES[id].name, realm: SUPERBOSSES[id].realm })) },
      { label: 'Warmaster', entries: [{ id: 'magnanita', name: 'Magnanita' }] },
    ],
  },
  {
    id: 'joyeria', label: 'Joyería', icon: '/icons/anillo.svg', title: 'Joyas de {origen}',
    groups: [
      { label: 'Superjefes', entries: JEWEL_SOURCES.filter((s) => s.category === 'epicos').map(({ id, name, realm }) => ({ id, name, realm })) },
      { label: 'Jefes y eventos', entries: jewels('vare', 'momo', 'aquantis', 'supremus') },
      { label: 'Se compran', entries: jewels('mercader') },
    ],
  },
];

// Links de cuando la página tenía una pestaña por tema
const OLD_HASH: Record<string, string> = { jefes: 'armas', superjefes: 'armaduras', magnanita: 'armaduras/magnanita' };

const REALM_OF = new Map(GEAR.flatMap((k) => k.groups.flatMap((g) => g.entries.map((s) => [s.id, s.realm] as const))));

function dot(id: string) {
  const realm = REALM_OF.get(id);
  return <span className={`block h-2 w-2 shrink-0 rounded-full ${realm ? REALM[realm].dot : NEUTRAL_TONE.dot}`} aria-hidden />;
}

export function GearGuide() {
  const t = useT();
  // Al cambiar de tipo sigue en el mismo jefe, si también tiene algo de ese tipo
  const nav = useCraftPlace(GEAR, OLD_HASH);
  const kind = GEAR.find((k) => k.id === nav.place.kind)!;
  const source = entriesOf(kind).find((s) => s.id === nav.place.entry)!;
  const [sub, setSub] = useState<Subclase>('Caballero');

  return (
    <div>
      <PageHeader
        title={t('Armas, armaduras y joyería')}
        description={t('Qué pide cada arma, armadura y joya que se craftea, con sus datos.')}
      />

      <CraftNav {...nav} kinds={GEAR} tabsLabel="Qué querés craftear" indexLabel="De dónde sale" marker={dot}>
        <h2 className="flex items-center gap-2.5 text-xl font-bold text-zinc-100">
          {dot(source.id)}
          {t(kind.title, { origen: t(source.name) })}
        </h2>
        {kind.id === 'armas' && <BossWeapons key={source.id} bossId={source.id} t={t} />}
        {kind.id === 'armaduras' && (source.id === 'magnanita'
          ? <MagnaniteSets sub={sub} onSub={setSub} t={t} />
          : <BossArmorSets key={source.id} bossId={source.id} sub={sub} onSub={setSub} t={t} />)}
        {kind.id === 'joyeria' && <JewelryCraft key={source.id} sourceId={source.id} t={t} />}
      </CraftNav>
    </div>
  );
}
