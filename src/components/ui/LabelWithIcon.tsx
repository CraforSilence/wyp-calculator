import { DamageIcon, StatIcon, type StatIconId } from '@/components/icons/StatIcons';
import { DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import type { DamageTypeName } from '@/types/weapon';

// Ícono de cada texto de stat tal como aparece en la web (con tildes, en español).
// "Resistencia a X" usa el ícono del tipo de daño X.
const BY_LABEL: Record<string, StatIconId> = {
  'Fuerza': 'fuerza',
  'Destreza': 'destreza',
  'Inteligencia': 'inteligencia',
  'Constitución': 'constitucion',
  'Concentración': 'concentracion',
  'Chance de crítico': 'critChance',
  'Daño crítico': 'critDmg',
  'Daño físico': 'cortante',
  'Daño mágico': 'fuego',
  'Resistencia física': 'resistFisico',
  'Resistencia mágica': 'resistMagico',
  'Resistencias de las mejoras de armadura': 'armadura',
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
  // Cajas de equipamiento
  'Maná': 'mana',
  'Regeneración de maná': 'mana',
  'Regeneración de salud': 'vida',
  'Atributo de clase': 'atributoClase',
  'Bonus de curación': 'curacion',
  'Daño físico/mágico': 'weaponDmg',
  'Bonus de armadura': 'armadura',
  'Velocidad de movimiento': 'moveSpeed',
  'Resistir daño físico/mágico': 'resistFisico',
  'Resistir daños específicos': 'resistMagico',
  'Fuerza / Destreza': 'fuerza',
  // Bonus de daño por tipo (como en la carga de armas)
  'Daño cortante': 'cortante',
  'Daño punzante': 'punzante',
  'Daño aplastante': 'aplastante',
  'Daño fuego': 'fuego',
  'Daño hielo': 'hielo',
  'Daño eléctrico': 'electrico',
  // Velocidades de gema
  'Vel. Ataque %': 'attackSpeed',
  'Vel. Invocación %': 'castSpeed',
};

// Color de cada tipo de daño: físicos en tonos cálidos, mágicos con el color del elemento
export const DAMAGE_TEXT_COLOR: Record<DamageTypeName, string> = {
  cortante: 'text-orange-200',
  punzante: 'text-orange-200',
  aplastante: 'text-orange-200',
  fuego: 'text-red-300',
  hielo: 'text-sky-300',
  electrico: 'text-yellow-200',
};

/** Tipo de daño con su ícono y su color (el texto ya traducido lo pasa quien llama) */
export function DamageText({ type, text }: { type: DamageTypeName; text?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 ${DAMAGE_TEXT_COLOR[type] ?? 'text-zinc-200'}`}>
      <DamageIcon type={type} />
      {text ?? DAMAGE_TYPE_LABELS[type]}
    </span>
  );
}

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
