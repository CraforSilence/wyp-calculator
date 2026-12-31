import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Crafteo', template: '%s · WypForge' },
  description: 'Bonus de daño de armas y armaduras crafteadas de Regnum Online, según material, calidad y rareza.',
};

export default function CrafteoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
