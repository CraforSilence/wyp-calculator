import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Materiales y mejoras',
  description: 'Recetas de materiales de Regnum Online, cómo mejorar un ítem y dónde se recolecta todo.',
};

export default function CrafteoMaterialesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
