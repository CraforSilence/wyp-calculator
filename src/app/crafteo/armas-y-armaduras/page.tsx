'use client';

import { GuidePage } from '@/components/crafting-guide/GuidePage';
import { GEAR_TOPICS } from '@/components/crafting-guide/topics';

export default function GearPage() {
  return (
    <GuidePage
      title="Armas, armaduras y joyería"
      description="Qué pide cada arma, armadura y joya que se craftea, con sus datos."
      topics={GEAR_TOPICS}
    />
  );
}
