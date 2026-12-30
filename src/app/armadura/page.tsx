'use client';

import { useState, useMemo } from 'react';
import { useArmorSets } from '@/hooks/useArmorSets';
import { useListView } from '@/hooks/useListView';
import { ALL_SUBCLASES, ArmorSetsBySubclass, setFitsSubclass, setKey } from '@/components/armor/ArmorSetsBySubclass';
import { setForSubclass } from '@/components/armor/ArmorSetTable';
import { ArmorSetDetail } from '@/components/armor/ArmorSetDetail';
import { ArmorComparison } from '@/components/armor/ArmorComparison';
import { ArmorSetForm } from '@/components/armor/ArmorSetForm';
import { PageHeader } from '@/components/layout/PageHeader';
import { ViewToggle } from '@/components/ui/ViewToggle';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { CATALOG_ARMOR_SETS } from '@/data/catalog-armor';
import { ARMOR_CLASSES } from '@/lib/engine/constants';
import { ImportModal } from '@/components/ui/ImportModal';
import { Modal } from '@/components/ui/Modal';
import { useShare } from '@/components/ui/ShareProvider';
import { useShareImport } from '@/hooks/useShareImport';
import type { ShareResult } from '@/lib/share';
import type { CatalogArmorSet } from '@/types/armor';
import type { Subclase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';
import { useFormScroll } from '@/hooks/useFormScroll';
import { SubclassIcon } from '@/components/icons/CharacterIcons';
import { SearchInput, matchesSearch } from '@/components/ui/SearchInput';

export default function ArmaduraPage() {
  const t = useT();
  const {
    sets, addSet, updateSet, deleteSet,
    hideSet, showSet, resetSet, resetAll,
    duplicateAsCustom, isModified, hiddenIds, hiddenCount,
  } = useArmorSets();
  const { toast } = useToast();
  const { share } = useShare();
  const { importShare } = useShareImport();
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [showHidden, setShowHidden] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const { formRef, toForm, back } = useFormScroll();
  const [editingSet, setEditingSet] = useState<CatalogArmorSet | null>(null);
  const [viewing, setViewing] = useState<{ set: CatalogArmorSet; subclase: Subclase } | null>(null);
  const [subclaseFilter, setSubclaseFilter] = useState<'Todas' | Subclase>('Todas');
  const [query, setQuery] = useState('');

  // Vista de los sets: tarjetas (como Armas) o tabla
  const { view, changeView } = useListView('regnum-armor-view');

  // Un set sin subclase aparece en las dos de su clase, y se busca por la del grupo
  const groupsOf = (list: CatalogArmorSet[]) =>
    ALL_SUBCLASES
      .filter((sc) => subclaseFilter === 'Todas' || sc === subclaseFilter)
      .map((sc) => ({
        subclase: sc,
        sets: list.filter((s) => setFitsSubclass(s, sc)
          && matchesSearch(query, `${s.nombre} ${t(s.clase)} ${t(sc)} ${s.notas ?? ''}`)),
      }))
      .filter((g) => g.sets.length > 0);
  const countSets = (groups: { sets: CatalogArmorSet[] }[]) => new Set(groups.flatMap((g) => g.sets.map((s) => s.id))).size;

  const baseGroups = groupsOf(sets.filter((s) => s.isDefault));
  const customGroups = groupsOf(sets.filter((s) => !s.isDefault));
  // Cada marcado, como lo usa la subclase del grupo donde se marcó
  const selectedSets = useMemo(() => sets.flatMap((s) => ALL_SUBCLASES
    .filter((sc) => setFitsSubclass(s, sc) && selectedKeys.includes(setKey(s.id, sc)))
    .map((sc) => ({
      ...setForSubclass(s, sc),
      id: setKey(s.id, sc),
      nombre: s.subclase ? s.nombre : `${s.nombre} · ${t(sc)}`,
    }))), [sets, selectedKeys, t]);

  const baseCount = countSets(baseGroups);
  const customCount = countSets(customGroups);

  const toggleSelect = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  const handleDelete = (set: CatalogArmorSet) => {
    if (set.isDefault) {
      hideSet(set.id);
      toast(t("Set oculto"), 'info');
    } else {
      deleteSet(set.id);
      toast(t("Set eliminado"), 'info');
    }
    setSelectedKeys((prev) => prev.filter((x) => !x.startsWith(`${set.id}|`)));
  };

  const handleShare = (set: CatalogArmorSet) => {
    const { id, createdAt, isDefault, ...data } = set;
    share('armor', data);
  };

  const handleImport = (result: ShareResult) => {
    toast(importShare(result).message, 'success');
  };

  const handleDuplicate = (set: CatalogArmorSet) => {
    duplicateAsCustom(set.id);
    toast(t("Set duplicado"), 'success');
  };

  const handleSave = (setData: Omit<CatalogArmorSet, 'id' | 'createdAt'>) => {
    if (editingSet) {
      updateSet(editingSet.id, setData);
      toast(t("Set actualizado"), 'success');
    } else {
      addSet(setData);
      toast(t("Set agregado"), 'success');
    }
    setShowForm(false);
    setEditingSet(null);
    back();
  };

  const handleEdit = (set: CatalogArmorSet) => {
    setEditingSet(set);
    setShowForm(true);
    toForm();
  };

  return (
    <div>
      <PageHeader
        title={t("Armaduras")}
        description={t('{base} base', { base: baseCount }) + (subclaseFilter !== 'Todas' ? ` (${t(subclaseFilter)})` : '') + t(', {propias} personalizadas', { propias: customCount }) + (hiddenCount > 0 ? t(', {n} ocultas', { n: hiddenCount }) : '')}
        actions={
          <div className="flex gap-2">
            {hiddenCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setShowHidden(!showHidden)}>
                {showHidden ? t("Cerrar ocultas") : `Ocultas (${hiddenCount})`}
              </Button>
            )}
            {selectedKeys.length > 0 && (
              <Button variant="secondary" size="sm" onClick={() => setSelectedKeys([])}>
                Deseleccionar ({selectedKeys.length})
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={resetAll}>{t("Reset todo")}</Button>
            <Button variant="secondary" size="sm" onClick={() => setShowImport(true)}>{t("Importar")}</Button>
            <Button size="sm" onClick={() => { setEditingSet(null); if (showForm) back(); else toForm(); setShowForm(!showForm); }}>
              {showForm ? t("Cerrar") : t("+ Nuevo set")}
            </Button>
          </div>
        }
      />

      {showForm && (
        <div ref={formRef} className="mb-6 scroll-mt-20">
          <ArmorSetForm
            key={editingSet?.id ?? 'new'}
            editingSet={editingSet}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditingSet(null); back(); }}
          />
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder={t('Buscar set por nombre o subclase...')}
            className="w-full sm:max-w-md"
          />
          <div className="ml-auto"><ViewToggle view={view} onChange={changeView} /></div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="group" aria-label={t('Subclase')}>
          {(['Todas', ...ALL_SUBCLASES] as const).map((sc) => (
            <button
              key={sc}
              onClick={() => setSubclaseFilter(sc)}
              aria-pressed={subclaseFilter === sc}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-base font-medium transition-colors cursor-pointer ${
                sc === 'Todas' ? 'col-span-2' : ''
              } ${
                subclaseFilter === sc
                  ? 'bg-amber-900/30 border-amber-700 text-amber-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {sc !== 'Todas' && <SubclassIcon subclase={sc} className="h-8 w-8" />}
              {t(sc)}
            </button>
          ))}
        </div>
      </div>

      {/* Hidden sets panel */}
      {showHidden && hiddenCount > 0 && (
        <div className="mb-6 bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <h3 className="text-base font-medium text-zinc-300 mb-2">{t("Sets ocultos")}</h3>
          <div className="flex flex-wrap gap-2">
            {hiddenIds.map((id) => {
              const s = CATALOG_ARMOR_SETS.find((cs) => cs.id === id);
              if (!s) return null;
              return (
                <button
                  key={id}
                  onClick={() => showSet(id)}
                  className="px-3 py-1 rounded text-sm bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-amber-600 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  {s.nombre} (mostrar)
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Comparison */}
      {selectedSets.length >= 2 && (
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4 border-b border-cyan-800/40 pb-2">
            <h2 className="text-lg font-bold text-cyan-400">{t('Comparación')}</h2>
            <Badge variant="info">{selectedSets.length} sets</Badge>
          </div>
          <ArmorComparison sets={selectedSets} armorClass={(set) => ARMOR_CLASSES[set.subclase as Subclase]} />
        </div>
      )}

      {selectedSets.length === 1 && (
        <div className="mb-6 text-center py-3 text-zinc-400 text-base bg-zinc-900 border border-zinc-800 rounded-lg">
          {t('Seleccioná al menos un set más para comparar.')}
        </div>
      )}

      <div className="space-y-8">
        {/* Mis sets (user-created) */}
        {customGroups.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4 border-b border-amber-800/40 pb-2">
              <h2 className="text-lg font-bold text-amber-300">{t("Mis sets")}</h2>
              <Badge variant="damage">{customCount}</Badge>
            </div>
            <ArmorSetsBySubclass
              view={view}
              groups={customGroups}
              onView={(set, subclase) => setViewing({ set, subclase })}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onShare={handleShare}
              selectedKeys={selectedKeys}
              onToggleSelect={toggleSelect}
            />
          </section>
        )}

        {/* Sets base (preloaded) */}
        {baseGroups.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4 border-b border-zinc-700/60 pb-2">
              <h2 className="text-lg font-bold text-zinc-300">{t("Sets base")}</h2>
              <Badge variant="info">{baseCount}</Badge>
            </div>
            <ArmorSetsBySubclass
              view={view}
              groups={baseGroups}
              onView={(set, subclase) => setViewing({ set, subclase })}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onShare={handleShare}
              onReset={(set) => { resetSet(set.id); toast(t("Set reseteado"), 'info'); }}
              isModified={isModified}
              selectedKeys={selectedKeys}
              onToggleSelect={toggleSelect}
            />
          </section>
        )}

        {sets.length > 0 && baseGroups.length === 0 && customGroups.length === 0 && (
          <div className="text-center py-12 text-zinc-400">
            <p>{t('Nada coincide con esa búsqueda.')}</p>
          </div>
        )}

        {sets.length === 0 && (
          <div className="text-center py-12 text-zinc-400">
            <p>{t('Todos los sets están ocultos.')}</p>
            <Button className="mt-4" onClick={resetAll}>{t("Mostrar todo")}</Button>
          </div>
        )}
      </div>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={t('Detalle del set')}>
        {viewing && (
          <ArmorSetDetail
            set={setForSubclass(viewing.set, viewing.subclase)}
            armorClass={ARMOR_CLASSES[viewing.subclase]}
            onEdit={() => { setViewing(null); handleEdit(viewing.set); }}
            onDuplicate={() => { setViewing(null); handleDuplicate(viewing.set); }}
          />
        )}
      </Modal>

      <ImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        expectedType="armor"
        onImport={handleImport}
      />
    </div>
  );
}
