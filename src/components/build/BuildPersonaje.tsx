'use client';

import { useCharacter } from '@/hooks/useCharacter';
import { SubclassCards } from '@/components/character/SubclassCards';
import { StatsPanel } from '@/components/character/StatsPanel';
import { GuideStep } from './GuideStep';
import { claseDe } from '@/lib/engine/constants';
import { missingMainStat, onClassChange } from '@/lib/character';
import type { Subclase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';

export function BuildPersonaje() {
  const t = useT();
  const { character, updateCharacter } = useCharacter();

  const handleChange = (subclase: Subclase) => {
    const clase = claseDe(subclase);
    // Entre las dos subclases de una clase no cambian ni la raza ni los atributos
    updateCharacter(clase === character.clase ? { subclase } : { clase, subclase, ...onClassChange(character, clase) });
  };

  return (
    <div className="space-y-4">
      <GuideStep n={1} title={t('Tu subclase')} hint={t('Tocá la que jugás. Define qué armas y armaduras podés usar.')} status="done">
        <SubclassCards value={character.subclase} onChange={handleChange} />
      </GuideStep>
      <GuideStep
        n={2}
        title={t('Tus atributos')}
        hint={t('Copialos de la ventana Atributos del juego. El que más importa es el Principal: sube el daño de tu arma.')}
        status={missingMainStat(character) ? 'todo' : 'done'}
      >
        <StatsPanel character={character} onUpdate={updateCharacter} />
      </GuideStep>
    </div>
  );
}
