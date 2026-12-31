import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Battlezones',
  description: 'Horario de las Battlezones de Ra en Regnum Online, en tu hora local.',
};

export default function BattlezoneLayout({ children }: { children: React.ReactNode }) {
  return children;
}
