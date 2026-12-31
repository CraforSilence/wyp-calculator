import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rankings',
  description: 'Ranking de armas de Regnum Online por DPS, daño, crítico y velocidad.',
};

export default function RankingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
