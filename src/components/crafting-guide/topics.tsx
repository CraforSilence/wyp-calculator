import type { ReactNode } from 'react';
import type { TFunction } from '@/i18n/I18nProvider';
import { TransmutationArtifact } from './TransmutationArtifact';

// Una pestaña de una página de Crafteo. El id va en la URL (#id) para poder compartirla.
// Para sumar un tema: un componente en esta carpeta y una entrada en la lista de su página, más sus
// textos en src/i18n/en.ts.
export type GuideTopic = {
  id: string;
  label: string;
  render: (t: TFunction) => ReactNode;
};

/** /crafteo/items: ítems especiales que modifican el equipo (una pestaña por ítem) */
export const ITEM_TOPICS: GuideTopic[] = [
  { id: 'transmutacion', label: 'Artefacto de Transmutación', render: (t) => <TransmutationArtifact t={t} /> },
];
