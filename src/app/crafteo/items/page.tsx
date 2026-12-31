'use client';

import { GuidePage } from '@/components/crafting-guide/GuidePage';
import { ITEM_TOPICS } from '@/components/crafting-guide/topics';

export default function CraftItemsPage() {
  return (
    <GuidePage
      title="Ítems de crafteo"
      description="Ítems especiales para modificar tu equipo: qué hacen y qué permiten."
      topics={ITEM_TOPICS}
    />
  );
}
