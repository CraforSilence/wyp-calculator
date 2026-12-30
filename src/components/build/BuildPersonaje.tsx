'use client';

import { useCharacter } from '@/hooks/useCharacter';
import { SubclassCards } from '@/components/character/SubclassCards';
import { StatsPanel } from '@/components/character/StatsPanel';
import { claseDe } from '@/lib/engine/constants';
import { onClassChange } from '@/lib/character';
import type { Subclase } from '@/types/character';

export function BuildPersonaje() {
  const { character, updateCharacter } = useCharacter();

  const handleChange = (subclase: Subclase) => {
    const clase = claseDe(subclase);
    // Entre las dos subclases de una clase no cambian ni la raza ni los atributos
    updateCharacter(clase === character.clase ? { subclase } : { clase, subclase, ...onClassChange(character, clase) });
  };

  return (
    <div className="space-y-6">
      <SubclassCards value={character.subclase} onChange={handleChange} />
      <StatsPanel character={character} onUpdate={updateCharacter} />
    </div>
  );
}
