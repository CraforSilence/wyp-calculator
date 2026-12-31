import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Comparar armas',
  description: 'Poné hasta 5 armas de Regnum Online lado a lado y mirá cuál rinde más.',
};

export default function CompararLayout({ children }: { children: React.ReactNode }) {
  return children;
}
