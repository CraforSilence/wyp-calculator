'use client';

import { GuidePage } from '@/components/crafting-guide/GuidePage';
import { MATERIAL_TOPICS } from '@/components/crafting-guide/topics';

export default function MaterialsPage() {
  return (
    <GuidePage
      title="Materiales y mejoras"
      description="Qué pide cada material, cómo se mejora un ítem al material siguiente y dónde se recolecta todo."
      topics={MATERIAL_TOPICS}
    />
  );
}
