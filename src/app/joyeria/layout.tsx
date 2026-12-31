import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Joyería',
  description: 'Anillos y amuletos de Regnum Online con sus bonus.',
};

export default function JoyeriaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
