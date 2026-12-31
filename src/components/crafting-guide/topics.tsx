import type { ReactNode } from 'react';
import type { TFunction } from '@/i18n/I18nProvider';
import { Materials } from './Materials';
import { Upgrades } from './Upgrades';
import { UpgradeSimulator } from './UpgradeSimulator';
import { ResourceMap } from './ResourceMap';
import { TransmutationArtifact } from './TransmutationArtifact';

// Una pestaña de una página de Crafteo. El id va en la URL (#id) para poder compartirla.
// Para sumar un tema: un componente en esta carpeta y una entrada en la lista de su página, más sus
// textos en src/i18n/en.ts.
export type GuideTopic = {
  id: string;
  label: string;
  /** Empieza un grupo nuevo: se dibuja una línea separadora antes de esta pestaña */
  newGroup?: boolean;
  render: (t: TFunction) => ReactNode;
};

/** /crafteo/items: ítems especiales que modifican el equipo (una pestaña por ítem) */
export const ITEM_TOPICS: GuideTopic[] = [
  { id: 'transmutacion', label: 'Artefacto de Transmutación', render: (t) => <TransmutationArtifact t={t} /> },
];

/** /crafteo/materiales: recetas de materiales, mejoras de material y dónde se recolecta cada cosa */
export const MATERIAL_TOPICS: GuideTopic[] = [
  { id: 'materiales', label: 'Materiales', render: (t) => <Materials t={t} /> },
  { id: 'mapa', label: 'Mapa de materiales', render: (t) => <ResourceMap t={t} /> },
  { id: 'mejoras', label: 'Mejoras', newGroup: true, render: (t) => <Upgrades t={t} /> },
  { id: 'simulador', label: 'Simular mejora', render: (t) => <UpgradeSimulator t={t} /> },
];
