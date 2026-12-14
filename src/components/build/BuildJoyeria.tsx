'use client';

import { bonusSelectOptions } from '@/lib/bonusDisplay';
import { useJewelry, aggregateJewelryBonuses } from '@/hooks/useJewelry';
import { useJewelryItems } from '@/hooks/useJewelryItems';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Card } from '@/components/ui/Card';
import { SlotEditor } from '@/components/weapons/SlotEditor';
import { IconSelect } from '@/components/ui/IconSelect';
import {
  JEWELRY_BONUS_TYPES, JEWELRY_BONUS_LABELS, JEWELRY_BONUS_CATEGORIES, JEWELRY_ICONS, JEWELRY_MAX_BONUSES,
} from '@/lib/engine/constants';
import type { JewelrySlot, JewelryBonusType, JewelryBonus, JewelryItem } from '@/types/jewelry';
import { useT } from '@/i18n/I18nProvider';

const SLOT_LABELS: Record<JewelrySlot, string> = {
  anillo1: 'Anillo 1',
  anillo2: 'Anillo 2',
  amuleto: 'Amuleto',
};

/** Mismos bonus sin importar el orden: así se reconoce qué joya guardada está puesta. */
const sameBonuses = (a: JewelryBonus[], b: JewelryBonus[]) => {
  const key = (l: JewelryBonus[]) => l.map((x) => `${x.type}:${x.value}`).sort().join('|');
  return a.length > 0 && key(a) === key(b);
};

/** Grupo del desplegable: las propias juntas y las precargadas por reino (sale de las notas). */
const presetGroup = (it: JewelryItem) =>
  !it.isDefault ? 'Mis joyas' : `Warmaster · ${it.notas.match(/\((Alsius|Syrtis|Ignis)\)/)?.[1] ?? 'Otras'}`;

const BONUS_OPTIONS = bonusSelectOptions(JEWELRY_BONUS_TYPES, (t) => JEWELRY_BONUS_LABELS[t as JewelryBonusType]);

export function BuildJoyeria() {
  const t = useT();
  const { jewelry, updatePiece, clearPiece, clearAll } = useJewelry();
  const { items: savedItems } = useJewelryItems();
  // Última joya elegida en cada pieza: si dos guardadas tienen los mismos bonus, se muestra la elegida
  const [chosen, setChosen] = useLocalStorage<Partial<Record<JewelrySlot, string>>>('regnum-build-jewelry-chosen', {});
  const totals = aggregateJewelryBonuses(jewelry);
  const hasAnyBonus = Object.values(jewelry).some((p) => p.bonuses.length > 0);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-3">
        <p className="text-sm text-zinc-400">{t('Cada pieza tiene hasta {n} bonus. Los slots vacíos no suman.', { n: JEWELRY_MAX_BONUSES })}</p>
        {hasAnyBonus && (
          <button
            onClick={clearAll}
            className="text-sm text-red-400 hover:text-red-200 hover:bg-red-400/10 px-2 py-1 rounded transition-colors"
            title={t("Borrar los bonus de las 3 piezas")}
          >
            {t('Limpiar joyería')}
          </button>
        )}
      </div>
      {/* Los dos anillos lado a lado y el amuleto abajo, a todo el ancho */}
      <div className="grid gap-4 md:grid-cols-2">
        {(['anillo1', 'anillo2', 'amuleto'] as JewelrySlot[]).map((slot) => {
          const piece = jewelry[slot];
          const filled = piece.bonuses.length;
          const presets = savedItems.filter((it) => it.slot === (slot === 'amuleto' ? 'amuleto' : 'anillo'));
          const wide = slot === 'amuleto';
          const generic = JEWELRY_ICONS[slot];
          const matches = presets.filter((it) => sameBonuses(piece.bonuses, it.bonuses));
          const equipped = matches.find((it) => it.id === chosen[slot]) ?? matches[0];
          const iconOf = (id: string) => presets.find((it) => it.id === id)?.icon ?? generic;

          return (
            <Card key={slot} className={`${filled ? '' : 'border-dashed'} ${wide ? 'md:col-span-2' : ''}`} title={
              <span className="flex items-center justify-between w-full gap-2">
                <span className="flex items-center gap-2">
                  {/* Las miniaturas del juego ya traen su marco; el ícono genérico va en el nuestro */}
                  {equipped?.icon
                    ? <img src={equipped.icon} alt={t(SLOT_LABELS[slot])} className="w-10 h-10 object-contain" />
                    : <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-zinc-700 bg-zinc-800 p-1"><img src={generic} alt={t(SLOT_LABELS[slot])} className="w-full h-full object-contain" /></span>}
                  <span className="flex flex-col">
                    {t(SLOT_LABELS[slot])}
                    <span className={`text-sm font-normal ${filled ? 'text-amber-300' : 'text-zinc-400'}`}>
                      {filled ? `${filled}/${JEWELRY_MAX_BONUSES} bonus` : t("Sin bonus")}
                    </span>
                  </span>
                </span>
                {filled > 0 && (
                  <button
                    onClick={() => clearPiece(slot)}
                    className="text-sm font-normal text-red-400 hover:text-red-200 hover:bg-red-400/10 px-2 py-1 rounded transition-colors"
                    title={t("Borrar los bonus de esta pieza")}
                  >
                    {t("Limpiar")}
                  </button>
                )}
              </span>
            }>
              <div className="flex flex-col gap-3">
                {presets.length > 0 && (
                  <div className={wide ? 'md:max-w-sm' : ''}>
                    <IconSelect
                      value={equipped?.id ?? ''}
                      onChange={(id) => {
                        const found = presets.find((it) => it.id === id);
                        if (!found) return;
                        updatePiece(slot, found.bonuses);
                        setChosen((prev) => ({ ...prev, [slot]: found.id }));
                      }}
                      tooltip={t("Copia los bonus de una joya guardada en /joyeria")}
                      renderIcon={(id) => {
                        const photo = id && iconOf(id) !== generic;
                        return <img src={iconOf(id)} alt="" className={photo ? 'w-[1.3em] h-[1.3em] object-contain' : 'w-[1.2em] h-[1.2em] object-contain'} />;
                      }}
                      options={[
                        { value: '', label: t('Precargar desde Mis joyas...') },
                        ...[...presets]
                          .sort((x, y) => Number(x.isDefault) - Number(y.isDefault))
                          .map((it) => ({ value: it.id, label: it.nombre, group: presetGroup(it) })),
                      ]}
                      className="w-full text-sm"
                    />
                  </div>
                )}
                <SlotEditor
                  rows={piece.bonuses.map((b) => ({ tipo: b.type, valor: b.value }))}
                  max={JEWELRY_MAX_BONUSES}
                  options={BONUS_OPTIONS}
                  selectTooltip={t('Tipo de bonus: atributo, resistencia, crítico, daño extra, etc. Se suman al total del personaje.')}
                  valueInput={() => ({ placeholder: t('Valor'), max: 999, tooltip: t('Valor del bonus tal como aparece en el tooltip del ítem.') })}
                  // Los slots vacios no se guardan: el editor los vuelve a completar al mostrar.
                  onChange={(rows) => updatePiece(slot, rows.filter((r) => r.tipo).map((r) => ({ type: r.tipo as JewelryBonusType, value: r.valor })))}
                  noun={{ one: 'bonus', many: 'bonus' }}
                  limitLabel={t(SLOT_LABELS[slot])}
                  valueWidthClass="w-[4.5rem]"
                  collapseEmpty
                  columns={wide ? 2 : 1}
                />
              </div>
            </Card>
          );
        })}
      </div>

      {Object.values(totals).some((v) => v) && (
        <Card title={t("Resumen")} className="mt-4">
          <div className="flex flex-col gap-3">
            {Object.entries(JEWELRY_BONUS_CATEGORIES).map(([catName, catTypes]) => {
              const catEntries = catTypes.filter((dt) => totals[dt]);
              if (catEntries.length === 0) return null;
              return (
                <div key={catName}>
                  <p className="text-sm text-zinc-400 mb-1">{catName}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-base">
                    {catEntries.map((dt) => (
                      <div key={dt}>
                        <span className="text-zinc-300">{t(JEWELRY_BONUS_LABELS[dt])}:</span>{' '}
                        <span className="text-amber-300 font-semibold">+{totals[dt]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
