import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Armas, armaduras y joyería',
  description: 'Qué pide cada arma, armadura y joya que se craftea en Regnum Online.',
};

export default function CrafteoArmasYArmadurasLayout({ children }: { children: React.ReactNode }) {
  return children;
}
