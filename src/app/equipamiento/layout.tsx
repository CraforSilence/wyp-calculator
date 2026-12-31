import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cajas de equipamiento',
  description: 'Qué bonus se pueden elegir en cada caja de equipamiento de Regnum Online y hasta cuánto suben.',
};

export default function EquipamientoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
