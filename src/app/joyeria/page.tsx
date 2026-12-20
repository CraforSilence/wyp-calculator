'use client';

import { useState, useMemo } from 'react';
import { useJewelryItems } from '@/hooks/useJewelryItems';
import { useShowMore } from '@/hooks/useShowMore';
import { JewelryForm } from '@/components/jewelry/JewelryForm';
import { JewelryTable } from '@/components/jewelry/JewelryTable';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { ImportModal } from '@/components/ui/ImportModal';
import { useShare } from '@/components/ui/ShareProvider';
import { useShareImport } from '@/hooks/useShareImport';
import type { ShareResult } from '@/lib/share';
import { DEFAULT_JEWELRY } from '@/data/default-jewelry';
import { JEWELRY_ICONS } from '@/lib/engine/constants';
import Link from 'next/link';
import type { JewelryItem } from '@/types/jewelry';
import { useT } from '@/i18n/I18nProvider';
import { useFormScroll } from '@/hooks/useFormScroll';

export default function JoyeriaPage() {
  const t = useT();
  const {
    items, addItem, updateItem, deleteItem,
    hideItem, showItem, resetItem, resetAll,
    duplicateAsCustom, isModified, hiddenIds, hiddenCount,
  } = useJewelryItems();
  const { toast } = useToast();
  const { share } = useShare();
  const { importShare } = useShareImport();
  const [showForm, setShowForm] = useState(false);
  const { formRef, toForm, back } = useFormScroll();
  const [editingItem, setEditingItem] = useState<JewelryItem | null>(null);
  const [showHidden, setShowHidden] = useState(false);
  const [showImport, setShowImport] = useState(false);

  const allBaseItems = useMemo(() => items.filter((j) => j.isDefault), [items]);
  const allCustomItems = useMemo(() => items.filter((j) => !j.isDefault), [items]);

  const baseShowMore = useShowMore(allBaseItems);
  const customShowMore = useShowMore(allCustomItems);

  const baseItems = baseShowMore.visible;
  const customItems = customShowMore.visible;

  const baseCount = allBaseItems.length;
  const customCount = allCustomItems.length;

  const handleSave = (data: Omit<JewelryItem, 'id' | 'createdAt'>) => {
    if (editingItem) {
      updateItem(editingItem.id, data);
      toast(t("Joya actualizada"), 'success');
    } else {
      addItem(data);
      toast(t("Joya agregada"), 'success');
    }
    setShowForm(false);
    setEditingItem(null);
    back();
  };

  const handleEdit = (item: JewelryItem) => {
    setEditingItem(item);
    setShowForm(true);
    toForm();
  };

  const handleShare = (item: JewelryItem) => {
    const { id, createdAt, isDefault, ...data } = item;
    share('jewelry', data);
  };

  const handleImport = (result: ShareResult) => {
    toast(importShare(result).message, 'success');
  };

  const handleDelete = (item: JewelryItem) => {
    if (item.isDefault) {
      hideItem(item.id);
      toast(t("Joya oculta"), 'info');
    } else {
      deleteItem(item.id);
      toast(t("Joya eliminada"), 'info');
    }
  };

  return (
    <div>
      <PageHeader
        title={t('Joyería')}
        description={t('{base} base, {propias} personalizadas', { base: baseCount, propias: customCount }) + (hiddenCount > 0 ? t(', {n} ocultas', { n: hiddenCount }) : '')}
        actions={
          <div className="flex gap-2">
            {hiddenCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setShowHidden(!showHidden)}>
                {showHidden ? t("Cerrar ocultas") : `Ocultas (${hiddenCount})`}
              </Button>
            )}
            {(customCount > 0 || hiddenCount > 0) && (
              <Button variant="secondary" size="sm" onClick={resetAll}>{t("Reset todo")}</Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setShowImport(true)}>{t("Importar")}</Button>
            <Button size="sm" onClick={() => { setEditingItem(null); if (showForm) back(); else toForm(); setShowForm(!showForm); }}>
              {showForm ? t("Cerrar") : t("+ Nueva joya")}
            </Button>
          </div>
        }
      />

      {/* Hidden items panel */}
      {showHidden && hiddenCount > 0 && (
        <div className="mb-6 bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <h3 className="text-base font-medium text-zinc-300 mb-2">{t("Joyas ocultas")}</h3>
          <div className="flex flex-wrap gap-2">
            {hiddenIds.map((id) => {
              const j = DEFAULT_JEWELRY.find((dj) => dj.id === id);
              if (!j) return null;
              return (
                <button
                  key={id}
                  onClick={() => showItem(id)}
                  className="px-3 py-1 rounded text-sm bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-amber-600 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  {j.nombre} (mostrar)
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showForm && (
        <div ref={formRef} className="mb-6 scroll-mt-20">
          <JewelryForm
            key={editingItem?.id ?? 'new'}
            editingItem={editingItem}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditingItem(null); back(); }}
          />
        </div>
      )}

      <div className="space-y-8">
        {/* Mis joyas (user-created) */}
        {allCustomItems.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4 border-b border-amber-800/40 pb-2">
              <h2 className="text-lg font-bold text-amber-300">{t("Mis joyas")}</h2>
              <Badge variant="damage">{customCount}</Badge>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg">
              <JewelryTable
                items={customItems}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={(item) => { duplicateAsCustom(item.id); toast(t("Joya duplicada"), 'success'); }}
                onShare={handleShare}
              />
            </div>
            {customShowMore.hasMore && (
              <button
                onClick={customShowMore.showMore}
                className="mt-4 w-full py-2 text-base text-amber-300 hover:text-amber-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-amber-800/60 transition-colors cursor-pointer"
              >
                Mostrar mas ({customShowMore.totalCount - customShowMore.visibleCount} restantes)
              </button>
            )}
          </section>
        )}

        {/* Joyas base (preloaded) */}
        {allBaseItems.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4 border-b border-zinc-700/60 pb-2">
              <h2 className="text-lg font-bold text-zinc-300">{t("Joyas base")}</h2>
              <Badge variant="info">{baseCount}</Badge>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg">
              <JewelryTable
                items={baseItems}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={(item) => { duplicateAsCustom(item.id); toast(t("Joya duplicada"), 'success'); }}
                onShare={handleShare}
                onReset={(item) => { resetItem(item.id); toast(t("Joya reseteada"), 'info'); }}
                isModified={isModified}
              />
            </div>
            {baseShowMore.hasMore && (
              <button
                onClick={baseShowMore.showMore}
                className="mt-4 w-full py-2 text-base text-zinc-300 hover:text-zinc-200 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors cursor-pointer"
              >
                Mostrar mas ({baseShowMore.totalCount - baseShowMore.visibleCount} restantes)
              </button>
            )}
          </section>
        )}

        {items.length === 0 && !showForm && (
          <div className="mx-auto max-w-lg rounded-lg border-2 border-dashed border-zinc-800 px-6 py-10 text-center animate-fade-in-up">
            <div className="mx-auto mb-4 flex justify-center gap-2" aria-hidden>
              {[JEWELRY_ICONS.anillo1, JEWELRY_ICONS.amuleto, JEWELRY_ICONS.anillo2].map((icon, i) => (
                <span key={i} className="inline-flex items-center justify-center w-12 h-12 rounded-lg border border-zinc-700 bg-zinc-800/80 p-1.5">
                  <img src={icon} alt="" className="w-full h-full object-contain opacity-80" />
                </span>
              ))}
            </div>
            <h2 className="text-lg font-semibold text-zinc-100">{t("Todavía no guardaste joyas")}</h2>
            <p className="mt-1 text-base text-zinc-300">
              {t('Guardá tus anillos y amuletos acá para precargarlos en el Build con un clic, o compartilos con un código.')}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button onClick={() => { setEditingItem(null); setShowForm(true); toForm(); }}>{t("+ Nueva joya")}</Button>
              <Button variant="secondary" onClick={() => setShowImport(true)}>{t("Importar código")}</Button>
            </div>
            <p className="mt-4 text-sm text-zinc-400">
              {t('¿Solo querés probar? Cargá los bonus directo en el')}{' '}
              <Link
                href="/build"
                onClick={() => { try { window.sessionStorage.setItem('regnum-build-tab', JSON.stringify('armas')); } catch { /* sin sessionStorage */ } }}
                className="text-amber-300 hover:text-amber-300 underline-offset-2 hover:underline">{t('Build, paso 2')}</Link>.
            </p>
          </div>
        )}
      </div>

      <ImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        expectedType="jewelry"
        onImport={handleImport}
      />
    </div>
  );
}
