import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Guerra',
  description: 'Fuertes, castillos, gemas y reliquias de cada reino de Regnum Online, al momento.',
};

export default function GuerraLayout({ children }: { children: React.ReactNode }) {
  return children;
}
