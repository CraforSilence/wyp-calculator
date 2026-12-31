import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Armas',
  description: 'Armas de Regnum Online con su daño, DPS y crítico, calculados con tu personaje.',
};

export default function ArmasLayout({ children }: { children: React.ReactNode }) {
  return children;
}
