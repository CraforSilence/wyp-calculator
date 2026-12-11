'use client';

import { GuidePage } from '@/components/crafting-guide/GuidePage';
import { GEAR_TOPICS } from '@/components/crafting-guide/topics';

export default function GearPage() {
  return (
    <GuidePage
      title="Armas y armaduras"
      description="Qué pide cada arma y armadura que se craftea, con sus stats."
      topics={GEAR_TOPICS}
    />
  );
}
