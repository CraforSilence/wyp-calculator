import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Armaduras',
  description: 'Sets de armadura de Regnum Online: protección por tipo de daño y bonus de cada uno.',
};

export default function ArmaduraLayout({ children }: { children: React.ReactNode }) {
  return children;
}
