import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Comparar armaduras',
  description: 'Poné hasta 5 sets de Regnum Online lado a lado y mirá cuál protege más.',
};

export default function CompararArmadurasLayout({ children }: { children: React.ReactNode }) {
  return children;
}
