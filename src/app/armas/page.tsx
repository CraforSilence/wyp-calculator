'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useCharacter } from '@/hooks/useCharacter';
import { useWeapons } from '@/hooks/useWeapons';
import { useShowMore } from '@/hooks/useShowMore';
import { calcWeaponDamage } from '@/lib/engine/damage';
import { WeaponForm } from '@/components/weapons/WeaponForm';
import { WeaponCard } from '@/components/weapons/WeaponCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { DEFAULT_WEAPONS } from '@/data/default-weapons';
import { CLASE_SUBCLASES, SUBCATEGORIAS_POR_CLASE } from '@/lib/engine/constants';
import { FactoryReset } from '@/components/ui/FactoryReset';
import { ImportModal } from '@/components/ui/ImportModal';
import { Modal } from '@/components/ui/Modal';
import { WeaponDetail } from '@/components/weapons/WeaponDetail';
import { stripWeapon } from '@/lib/share';
import { useShare } from '@/components/ui/ShareProvider';
import { useShareImport } from '@/hooks/useShareImport';
import type { ShareResult } from '@/lib/share';
import type { Weapon, Subcategoria, WeaponCalcResult } from '@/types/weapon';
import type { Clase, Subclase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';
import { WeaponIcon } from '@/components/icons/WeaponIcon';
import { useFormScroll } from '@/hooks/useFormScroll';
import { ClassIcon, SubclassIcon } from '@/components/icons/CharacterIcons';
import { SearchInput, matchesSearch } from '@/components/ui/SearchInput';

export default function ArmasPage() {
  const t = useT();
  const { character } = useCharacter();
  const {
    weapons, addWeapon, updateWeapon, deleteWeapon,
    hideWeapon, showWeapon, resetWeapon, resetAll, showAll, changes,
    duplicateAsTemp, isModified, hiddenIds, hiddenCount,
  } = useWeapons();
  const { toast } = useToast();
  const { share } = useShare();
  const { importShare } = useShareImport();
  const [showForm, setShowForm] = useState(false);
  const { formRef, toForm, back } = useFormScroll();
  const [editingWeapon, setEditingWeapon] = useState<Weapon | null>(null);
  const [viewing, setViewing] = useState<{ weapon: Weapon; result: WeaponCalcResult } | null>(null);
  const [showHidden, setShowHidden] = useState(false);
  const [claseFilter, setClaseFilter] = useState<'Todas' | Clase>('Todas');
  const [subclaseFilter, setSubclaseFilter] = useState<'Todas' | Subclase>('Todas');
  const [subcatFilter, setSubcatFilter] = useState<'Todas' | Subcategoria>('Todas');
  const [showImport, setShowImport] = useState(false);
  const [query, setQuery] = useState('');

  type CalcItem = { weapon: Weapon; result: ReturnType<typeof calcWeaponDamage> };

  const calcResults = useMemo(() => {
    return weapons.map((w) => ({
      weapon: w,
      result: calcWeaponDamage(w, character, null),
    }));
  }, [weapons, character]);

  const subclaseOptions = claseFilter === 'Todas' ? [] : CLASE_SUBCLASES[claseFilter] ?? [];

  // Clase y subclase: un arma sin subclase sirve para las dos subclases de su clase
  const matchesClass = useCallback((w: Weapon) =>
    (claseFilter === 'Todas' || w.clase === claseFilter) &&
    (subclaseFilter === 'Todas' || !w.subclase || w.subclase === subclaseFilter), [claseFilter, subclaseFilter]);

  // Tipos: los que hay entre las armas de esa clase/subclase, en el orden de siempre
  const subcatOptions = useMemo(() => {
    if (claseFilter === 'Todas') return [];
    const present = new Set(weapons.filter(matchesClass).map((w) => w.subcategoria as string));
    return (SUBCATEGORIAS_POR_CLASE[claseFilter] ?? []).filter((s) => present.has(s));
  }, [claseFilter, weapons, matchesClass]);

  // Si el tipo elegido deja de existir (por ejemplo, al ocultar armas), se vuelve a "Todas"
  useEffect(() => {
    if (subcatFilter !== 'Todas' && !subcatOptions.includes(subcatFilter)) setSubcatFilter('Todas');
  }, [subcatFilter, subcatOptions]);

  const filterItems = (r: CalcItem) => {
    if (!matchesClass(r.weapon)) return false;
    if (subcatFilter !== 'Todas' && r.weapon.subcategoria !== subcatFilter) return false;
    const w = r.weapon;
    return matchesSearch(query, `${w.nombre} ${t(w.clase)} ${w.subclase ? t(w.subclase) : ''} ${t(w.subcategoria)} ${w.rareza ?? ''}`);
  };

  // Helper: group items by clase -> subcategoria
  const groupByClase = (items: CalcItem[]) => {
    const map = new Map<string, Map<string, CalcItem[]>>();
    for (const item of items) {
      const { clase, subcategoria } = item.weapon;
      if (!map.has(clase)) map.set(clase, new Map());
      const subMap = map.get(clase)!;
      if (!subMap.has(subcategoria)) subMap.set(subcategoria, []);
      subMap.get(subcategoria)!.push(item);
    }
    return map;
  };

  const allBaseResults = useMemo(() => calcResults.filter((r) => r.weapon.isDefault).filter(filterItems), [calcResults, claseFilter, subclaseFilter, subcatFilter, query, t]);
  const allCustomResults = useMemo(() => calcResults.filter((r) => !r.weapon.isDefault).filter(filterItems), [calcResults, claseFilter, subclaseFilter, subcatFilter, query, t]);

  const baseShowMore = useShowMore(allBaseResults);
  const customShowMore = useShowMore(allCustomResults);

  const baseResults = baseShowMore.visible;
  const customResults = customShowMore.visible;

  const groupedBase = useMemo(() => groupByClase(baseResults), [baseResults]);
  const groupedCustom = useMemo(() => groupByClase(customResults), [customResults]);

  const handleSave = (weaponData: Omit<Weapon, 'id' | 'createdAt'>) => {
    if (editingWeapon) {
      updateWeapon(editingWeapon.id, weaponData);
      toast(t("Arma actualizada"), 'success');
    } else {
      addWeapon(weaponData);
      toast(t("Arma agregada"), 'success');
    }
    setShowForm(false);
    setEditingWeapon(null);
    back();
  };

  const handleEdit = (weapon: Weapon) => {
    setEditingWeapon(weapon);
    setShowForm(true);
    toForm();
  };

  const handleShare = (weapon: Weapon) => {
    share('weapon', stripWeapon(weapon));
  };

  const handleImport = (result: ShareResult) => {
    toast(importShare(result).message, 'success');
  };

  const tempCount = allCustomResults.length;
  const defaultCount = allBaseResults.length;

  return (
    <div>
      <PageHeader
        title={t("Armas")}
        description={t('{base} base, {propias} personalizadas', { base: defaultCount, propias: tempCount }) + (hiddenCount > 0 ? t(', {n} ocultas', { n: hiddenCount }) : '')}
        actions={
          <div className="flex gap-2">
            {hiddenCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setShowHidden(!showHidden)}>
                {showHidden ? t("Cerrar ocultas") : t('Ocultas ({n})', { n: hiddenCount })}
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setShowImport(true)}>{t("Importar")}</Button>
            <Button size="sm" onClick={() => { setEditingWeapon(null); if (showForm) back(); else toForm(); setShowForm(!showForm); }}>
              {showForm ? t("Cerrar") : t("+ Nueva arma")}
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder={t('Buscar arma por nombre, tipo, rareza...')}
          className="w-full sm:max-w-md"
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-zinc-400">{t("Clase:")}</span>
          {(['Todas', 'Guerrero', 'Arquero', 'Mago'] as const).map((c) => (
            <button
              key={c}
              onClick={() => { setClaseFilter(c); setSubclaseFilter('Todas'); setSubcatFilter('Todas'); }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-sm border transition-colors cursor-pointer ${
                claseFilter === c
                  ? 'bg-amber-900/30 border-amber-700 text-amber-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {c !== 'Todas' && <ClassIcon clase={c} className="w-5 h-5 -my-1" />}
              {t(c)}
            </button>
          ))}
        </div>
        {subclaseOptions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-zinc-400">{t("Subclase:")}</span>
            <button
              onClick={() => { setSubclaseFilter('Todas'); setSubcatFilter('Todas'); }}
              className={`px-3 py-1 rounded text-sm border transition-colors cursor-pointer ${
                subclaseFilter === 'Todas'
                  ? 'bg-cyan-900/30 border-cyan-700 text-cyan-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {t("Todas")}
            </button>
            {subclaseOptions.map((sc) => (
              <button
                key={sc}
                onClick={() => { setSubclaseFilter(sc); setSubcatFilter('Todas'); }}
                className={`flex items-center gap-1.5 px-3 py-1 rounded text-sm border transition-colors cursor-pointer ${
                  subclaseFilter === sc
                    ? 'bg-cyan-900/30 border-cyan-700 text-cyan-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <SubclassIcon subclase={sc} className="w-5 h-5 -my-1" />
                {t(sc)}
              </button>
            ))}
          </div>
        )}
        {subcatOptions.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-zinc-400">{t("Tipo:")}</span>
            <button
              onClick={() => setSubcatFilter('Todas')}
              className={`px-3 py-1 rounded text-sm border transition-colors cursor-pointer ${
                subcatFilter === 'Todas'
                  ? 'bg-emerald-900/30 border-emerald-700 text-emerald-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {t("Todas")}
            </button>
            {subcatOptions.map((sc) => (
              <button
                key={sc}
                onClick={() => setSubcatFilter(sc as Subcategoria)}
                className={`px-3 py-1 rounded text-sm border transition-colors cursor-pointer ${
                  subcatFilter === sc
                    ? 'bg-emerald-900/30 border-emerald-700 text-emerald-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <WeaponIcon subcategoria={sc} /> {t(sc)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hidden weapons panel */}
      {showHidden && hiddenCount > 0 && (
        <div className="mb-6 bg-zinc-900 border border-zinc-800 rounded-lg p-4">
          <h3 className="text-base font-medium text-zinc-300 mb-2">{t("Armas ocultas")}</h3>
          <div className="flex flex-wrap gap-2">
            {hiddenIds.map((id) => {
              const w = DEFAULT_WEAPONS.find((dw) => dw.id === id);
              if (!w) return null;
              return (
                <button
                  key={id}
                  onClick={() => showWeapon(id)}
                  className="px-3 py-1 rounded text-sm bg-zinc-800 text-zinc-300 border border-zinc-700 hover:border-amber-600 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  {w.nombre} ({t('mostrar')})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showForm && (
        <div ref={formRef} className="mb-6 scroll-mt-20">
          <WeaponForm
            // El formulario copia el arma a su estado al montarse: sin key, editar otra arma con el
            // formulario abierto seguía mostrando la anterior
            key={editingWeapon?.id ?? 'new'}
            editingWeapon={editingWeapon}
            onSave={handleSave}
            onCancel={() => { setShowForm(false); setEditingWeapon(null); back(); }}
          />
        </div>
      )}

      <div className="space-y-8">
        {/* Mis armas (user-created) */}
        {allCustomResults.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4 border-b border-amber-800/40 pb-2">
              <h2 className="text-lg font-bold text-amber-300">{t("Mis armas")}</h2>
              <Badge variant="damage">{allCustomResults.length}</Badge>
            </div>
            <div className="space-y-6">
              {Array.from(groupedCustom.entries()).map(([clase, subMap]) => (
                <div key={clase}>
                  <h3 className="text-xl font-bold text-zinc-100 mb-3">{clase}</h3>
                  {Array.from(subMap.entries()).map(([subcat, items]) => (
                    <div key={subcat} className="mb-4">
                      <h4 className="text-base font-medium text-zinc-300 mb-2 flex items-center gap-1.5"><WeaponIcon subcategoria={subcat} className="w-5 h-5" /> {t(subcat)} ({items.length})</h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {items
                          .sort((a, b) => b.result.dpsEfectivo - a.result.dpsEfectivo)
                          .map(({ weapon, result }) => (
                            <WeaponCard
                              key={weapon.id}
                              weapon={weapon}
                              calcResult={result}
                              onView={() => setViewing({ weapon, result })}
                              onEdit={() => handleEdit(weapon)}
                              onDelete={() => { const undo = deleteWeapon(weapon.id); toast(t("Arma eliminada"), 'info', { label: t('Deshacer'), onClick: undo }); }}
                              onDuplicate={() => { duplicateAsTemp(weapon.id); toast(t("Arma duplicada"), 'success'); }}
                              onShare={() => handleShare(weapon)}
                              isModified={false}
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {customShowMore.hasMore && (
              <button
                onClick={customShowMore.showMore}
                className="mt-4 w-full py-2 text-base text-amber-300 hover:text-amber-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-amber-800/60 transition-colors cursor-pointer"
              >
                {t('Mostrar más ({n} restantes)', { n: customShowMore.totalCount - customShowMore.visibleCount })}
              </button>
            )}
          </section>
        )}

        {/* Armas base (preloaded) */}
        {allBaseResults.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4 border-b border-zinc-700/60 pb-2">
              <h2 className="text-lg font-bold text-zinc-300">{t("Armas base")}</h2>
              <Badge variant="info">{allBaseResults.length}</Badge>
            </div>
            <div className="space-y-6">
              {Array.from(groupedBase.entries()).map(([clase, subMap]) => (
                <div key={clase}>
                  <h3 className="text-xl font-bold text-zinc-100 mb-3">{clase}</h3>
                  {Array.from(subMap.entries()).map(([subcat, items]) => (
                    <div key={subcat} className="mb-4">
                      <h4 className="text-base font-medium text-zinc-300 mb-2 flex items-center gap-1.5"><WeaponIcon subcategoria={subcat} className="w-5 h-5" /> {t(subcat)} ({items.length})</h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {items
                          .sort((a, b) => b.result.dpsEfectivo - a.result.dpsEfectivo)
                          .map(({ weapon, result }) => (
                            <WeaponCard
                              key={weapon.id}
                              weapon={weapon}
                              calcResult={result}
                              onView={() => setViewing({ weapon, result })}
                              onEdit={() => handleEdit(weapon)}
                              onDelete={() => { hideWeapon(weapon.id); toast(t("Arma oculta"), 'info', { label: t('Deshacer'), onClick: () => showWeapon(weapon.id) }); }}
                              onDuplicate={() => { duplicateAsTemp(weapon.id); toast(t("Arma duplicada"), 'success'); }}
                              onShare={() => handleShare(weapon)}
                              onReset={isModified(weapon.id) ? () => { const undo = resetWeapon(weapon.id); toast(t("El arma volvió a su versión original"), 'info', { label: t('Deshacer'), onClick: undo }); } : undefined}
                              isModified={isModified(weapon.id)}
                            />
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {baseShowMore.hasMore && (
              <button
                onClick={baseShowMore.showMore}
                className="mt-4 w-full py-2 text-base text-zinc-300 hover:text-zinc-200 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors cursor-pointer"
              >
                {t('Mostrar más ({n} restantes)', { n: baseShowMore.totalCount - baseShowMore.visibleCount })}
              </button>
            )}
          </section>
        )}

        {weapons.length > 0 && allBaseResults.length === 0 && allCustomResults.length === 0 && (
          <div className="text-center py-12 text-zinc-400">
            <p>{t('Nada coincide con esa búsqueda.')}</p>
          </div>
        )}

        {weapons.length === 0 && (
          <div className="text-center py-12 text-zinc-400">
            <p>{t('Todas las armas están ocultas.')}</p>
            <Button className="mt-4" onClick={showAll}>{t("Mostrar todo")}</Button>
          </div>
        )}
      </div>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.result.nombre || ''} size="md">
        {viewing && (
          <WeaponDetail
            weapon={viewing.weapon}
            result={viewing.result}
            subclase={character.subclase}
            actions={
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" variant="secondary" className="w-full" onClick={() => { const w = viewing.weapon; setViewing(null); duplicateAsTemp(w.id); toast(t("Arma duplicada"), 'success'); }}>{t("Duplicar")}</Button>
                <Button size="sm" className="w-full" onClick={() => { const w = viewing.weapon; setViewing(null); handleEdit(w); }}>{t("Editar")}</Button>
              </div>
            }
          />
        )}
      </Modal>

      <FactoryReset changes={changes} onReset={resetAll} />

      <ImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        expectedType="weapon"
        onImport={handleImport}
      />
    </div>
  );
}
