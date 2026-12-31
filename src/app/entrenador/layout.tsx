import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Entrenador',
  description: 'Repartí los puntos de disciplina y de poder de Regnum Online y compartí tu setup.',
};

export default function EntrenadorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
