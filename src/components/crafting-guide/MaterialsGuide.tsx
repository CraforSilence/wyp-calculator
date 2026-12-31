'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { MATERIAL_GROUPS, MATERIAL_RECIPES } from '@/data/materials';
import { MAP_MATERIALS } from '@/data/resource-map';
import { UPGRADE_LINES, tierIconItem } from '@/data/upgrades';
import { useT } from '@/i18n/I18nProvider';
import { CraftNav, entriesOf, useCraftPlace, type NavKind } from './CraftNav';
import { ItemIcon } from './ItemIcon';
import { Materials } from './Materials';
import { ResourceMap } from './ResourceMap';
import { UpgradeSimulator } from './UpgradeSimulator';
import { Upgrades } from './Upgrades';

/** Primera entrada de Materiales y del Mapa: sin filtrar */
const ALL = 'todos';

const UPGRADES = UPGRADE_LINES.flatMap((line) => line.steps.map((step, i) => ({ id: `${line.id}-${i + 1}`, line, step })));

const KINDS: NavKind[] = [
  {
    id: 'materiales', label: 'Materiales', icon: '/icons/materiales.svg',
    groups: [
      { label: '', entries: [{ id: ALL, name: 'Todas las recetas', count: MATERIAL_RECIPES.length }] },
      { label: 'Recetas de', entries: MATERIAL_GROUPS.map((g) => ({ id: g.id, name: g.label, count: g.recipes.length })) },
    ],
  },
  {
    id: 'mapa', label: 'Mapa', icon: '/icons/mapa.svg',
    groups: [
      { label: '', entries: [{ id: ALL, name: 'Todos los materiales' }] },
      { label: 'Zonas de', entries: MAP_MATERIALS.map((m) => ({ id: m.id, name: m.name, count: m.zones.length })) },
    ],
  },
  {
    id: 'mejoras', label: 'Mejoras', icon: '/icons/mejoras.svg',
    groups: UPGRADE_LINES.map((line) => ({
      label: line.label,
      entries: UPGRADES.filter((u) => u.line === line).map((u) => ({ id: u.id, name: u.step.to })),
    })),
  },
  { id: 'simulador', label: 'Simular', icon: '/icons/simular.svg', groups: [] },
];

function marker(id: string) {
  const upgrade = UPGRADES.find((u) => u.id === id);
  if (upgrade) {
    const icon = tierIconItem(upgrade.line, upgrade.step.to);
    return icon ? <ItemIcon name={icon} className="h-6 w-6" /> : null;
  }
  const zone = MAP_MATERIALS.find((m) => m.id === id);
  if (zone) return <span className="h-3.5 w-3.5 rounded-sm border border-white/40" style={{ background: zone.color }} aria-hidden />;
  const group = MATERIAL_GROUPS.find((g) => g.id === id);
  return group ? <ItemIcon name={group.icon} className="h-6 w-6" /> : null;
}

export function MaterialsGuide() {
  const t = useT();
  const nav = useCraftPlace(KINDS);
  const { place, go } = nav;
  const [query, setQuery] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const entry = entriesOf(KINDS.find((k) => k.id === place.kind)!).find((e) => e.id === place.entry);
  const upgrade = UPGRADES.find((u) => u.id === place.entry);

  return (
    <div>
      <PageHeader
        title={t('Materiales y mejoras')}
        description={t('Qué pide cada material, cómo se mejora un ítem al material siguiente y dónde se recolecta todo.')}
      />
      <CraftNav
        {...nav}
        // Elegir en el menú deja de lado lo que se estaba buscando
        go={(kind, id) => { setQuery(''); setHovered(null); go(kind, id); }}
        kinds={KINDS}
        tabsLabel="Qué querés ver"
        indexLabel={place.kind === 'mejoras' ? 'Mejorar a' : 'Qué material'}
        marker={marker}
        onHover={place.kind === 'mapa' ? (id) => setHovered(id === ALL ? null : id) : undefined}
      >
        {/* La mejora ya lleva su título ("Acero → Acero fino") */}
        {place.kind !== 'mejoras' && (
          <h2 className="text-xl font-bold text-zinc-100">{t(place.kind === 'simulador' ? 'Simular mejora' : entry!.name)}</h2>
        )}
        {place.kind === 'materiales' && (
          <Materials
            group={place.entry === ALL ? null : place.entry}
            query={query}
            // La búsqueda es en todas las recetas, no solo en las del grupo
            onQuery={(q) => { setQuery(q); if (q.trim() && place.entry !== ALL) go('materiales', ALL); }}
            t={t}
          />
        )}
        {place.kind === 'mapa' && (
          <ResourceMap
            selected={place.entry === ALL ? null : place.entry}
            onSelect={(id) => go('mapa', id ?? ALL)}
            hovered={hovered}
            onHover={setHovered}
            t={t}
          />
        )}
        {place.kind === 'mejoras' && upgrade && (
          <Upgrades
            line={upgrade.line}
            step={upgrade.step}
            onStep={(step) => go('mejoras', UPGRADES.find((u) => u.step === step)!.id)}
            t={t}
          />
        )}
        {place.kind === 'simulador' && <UpgradeSimulator t={t} />}
      </CraftNav>
    </div>
  );
}
