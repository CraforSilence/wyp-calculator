import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ítems de crafteo',
  description: 'Ítems especiales de Regnum Online para modificar tu equipo: qué hacen y qué permiten.',
};

export default function CrafteoItemsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
