import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Build',
  description: 'Armá tu personaje de Regnum Online y simulá cuánto daño hacés y recibís.',
};

export default function BuildLayout({ children }: { children: React.ReactNode }) {
  return children;
}
