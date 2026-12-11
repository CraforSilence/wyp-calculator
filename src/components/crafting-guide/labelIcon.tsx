import { StatIcon, type StatIconId } from '@/components/icons/StatIcons';

// Ícono de cada texto de stat tal como aparece en la Guía (con tildes, en español).
// "Resistencia a X" usa el ícono del tipo de daño X.
const BY_LABEL: Record<string, StatIconId> = {
  'Fuerza': 'fuerza',
  'Destreza': 'destreza',
  'Inteligencia': 'inteligencia',
  'Constitución': 'constitucion',
  'Concentración': 'concentracion',
  'Chance de crítico': 'critChance',
  'Daño crítico': 'critDmg',
  'Velocidad de ataque': 'attackSpeed',
  'Velocidad de invocación': 'castSpeed',
  'Salud': 'vida',
  'Rango': 'rango',
  'Rango de ataque': 'rango',
  'Resistencia a aplastante': 'aplastante',
  'Resistencia a punzante': 'punzante',
  'Resistencia a cortante': 'cortante',
  'Resistencia a fuego': 'fuego',
  'Resistencia a hielo': 'hielo',
  'Resistencia a eléctrico': 'electrico',
};

/** Texto con su ícono adelante (si lo tiene). */
export function LabelWithIcon({ label, text }: { label: string; text: string }) {
  const id = BY_LABEL[label];
  return (
    <span className="inline-flex items-center gap-1.5">
      {id && <StatIcon id={id} />}
      {text}
    </span>
  );
}
