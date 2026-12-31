import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Armas y armaduras',
  description: 'Qué pide cada arma y armadura que se craftea en Regnum Online.',
};

export default function CrafteoArmasYArmadurasLayout({ children }: { children: React.ReactNode }) {
  return children;
}
