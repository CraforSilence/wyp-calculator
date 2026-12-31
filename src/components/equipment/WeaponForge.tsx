'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge, rarezaToBadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { useCharacter } from '@/hooks/useCharacter';
import { useWeapons } from '@/hooks/useWeapons';
import { calcWeaponDamage } from '@/lib/engine/damage';
import { DAMAGE_TYPE_LABELS } from '@/lib/engine/constants';
import { DamageText } from '@/components/ui/LabelWithIcon';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import {
  FORGE_RARITIES, forgeWeaponDamage, formatForgeValue,
  type ForgeBase, type ForgeBox, type ForgeOption, type ForgeRarity,
} from '@/data/weapon-forge';
import type { DamageTypeName, Velocidad, Weapon } from '@/types/weapon';

type PickedMod = { option: ForgeOption; elevable: boolean };

const VELOCIDAD_LABELS: Record<Velocidad, string> = { rapida: 'Rápida', media: 'Media', lenta: 'Lenta' };

/** Arma lista para el motor y para "Mis armas". `atMax`: material máximo y elevables al tope. */
function buildWeapon(
  forge: ForgeBox, base: ForgeBase, rareza: ForgeRarity, mods: PickedMod[], atMax: boolean,
): Omit<Weapon, 'id' | 'createdAt'> {
  const material = atMax ? forge.maxMaterial : base.material;
  const w: Omit<Weapon, 'id' | 'createdAt'> = {
    nombre: `${base.nombre} de ${material}`,
    clase: forge.claseRequerida,
    subcategoria: base.subcategoria,
    rareza,
    velocidad: base.velocidad,
    bonusStat: 0,
    atributos: {},
    bonusAtributo: forgeWeaponDamage(forge, material, base.calidad, rareza),
    critChanceExtra: forge.critFijo,
    critDmgExtra: 0,
    attackSpeedPct: 0,
    castSpeedPct: 0,
    atributoClasePct: 0,
    tiposDano: { ...base.tiposDano },
    bonusDano: {},
    muescas: {},
    notas: '',
  };
  const notas: string[] = [`Ítem nivel ${base.nivel}`, `${base.calidad}`];
  for (const { option: o, elevable } of mods) {
    const v = atMax && elevable ? o.max : o.base;
    notas.push(`${o.label} ${formatForgeValue(o, v)}${elevable ? (atMax ? ' (elevado)' : ` (elevable a ${formatForgeValue(o, o.max)})`) : ''}`);
    const e = o.effect;
    if (e.kind === 'dano') w.bonusDano[e.tipo] = (w.bonusDano[e.tipo] ?? 0) + v;
    else if (e.kind === 'attr') w.atributos![e.attr] = (w.atributos![e.attr] ?? 0) + v;
    else if (e.kind === 'crit') w.critChanceExtra += v;
    else if (e.kind === 'critDmg') w.critDmgExtra += v;
    else if (e.kind === 'atkSpeed') w.attackSpeedPct += v;
    else if (e.kind === 'castSpeed') w.castSpeedPct = (w.castSpeedPct ?? 0) + v;
    else if (e.kind === 'attrPct') w.atributoClasePct += v;
  }
  w.notas = `Simulada en Cajas de equipamiento. ${notas.join('. ')}.`;
  return w;
}

export function WeaponForge({ forge }: { forge: ForgeBox }) {
  const t = useT();
  const { toast } = useToast();
  const { character } = useCharacter();
  const { addWeapon } = useWeapons();

  const [baseId, setBaseId] = useState(forge.bases[0]?.id ?? '');
  const [rareza, setRareza] = useState<ForgeRarity>('Legendaria');
  const [picks, setPicks] = useState<string[]>(() => forge.slots.map(() => ''));
  const [elevables, setElevables] = useState<boolean[]>(() => forge.slots.map(() => false));

  // Cajas sin armas cargadas todavía (guerreros y báculos): se eligen modificadores pero no hay tooltip.
  const base: ForgeBase | undefined = forge.bases.find((b) => b.id === baseId) ?? forge.bases[0];
  const maxElevables = FORGE_RARITIES.find((r) => r.name === rareza)!.elevables;
  const activeSlots = forge.slots
    .map((slot, i) => ({ slot, i }))
    .filter(({ slot }) => rareza === 'Legendaria' || !slot.legendaryOnly);

  const mods: PickedMod[] = useMemo(
    () => forge.slots.flatMap((slot, i) => {
      if (slot.legendaryOnly && rareza !== 'Legendaria') return [];
      const option = slot.options.find((o) => o.id === picks[i]);
      return option ? [{ option, elevable: elevables[i] }] : [];
    }),
    [forge, rareza, picks, elevables],
  );
  const complete = mods.length === activeSlots.length;
  const usedElevables = activeSlots.filter(({ i }) => elevables[i]).length;

  const changeRareza = (r: ForgeRarity) => {
    setRareza(r);
    const limit = FORGE_RARITIES.find((x) => x.name === r)!.elevables;
    // Al pasar a Épica se pierde el slot de la Legendaria y sobran elevables: quedan los primeros.
    setElevables((prev) => {
      let left = limit;
      return prev.map((on, i) => {
        if (!on || (r !== 'Legendaria' && forge.slots[i].legendaryOnly) || left === 0) return false;
        left--;
        return true;
      });
    });
  };

  const setPick = (i: number, id: string) => {
    setPicks((p) => p.map((v, j) => (j === i ? id : v)));
    if (!id) setElevables((p) => p.map((v, j) => (j === i ? false : v)));
  };
  const toggleElevable = (i: number) => setElevables((p) => p.map((v, j) => (j === i ? !v : v)));

  const boxWeapon = useMemo(() => base && buildWeapon(forge, base, rareza, mods, false), [forge, base, rareza, mods]);
  const maxWeapon = useMemo(() => base && buildWeapon(forge, base, rareza, mods, true), [forge, base, rareza, mods]);

  const save = (w: Omit<Weapon, 'id' | 'createdAt'>) => {
    if (!complete) {
      toast(t('Elegí los {n} modificadores antes de guardar', { n: activeSlots.length }), 'error');
      return;
    }
    if (addWeapon(w)) toast(t('"{arma}" guardada en Mis armas', { arma: w.nombre }), 'success');
    else toast(t('Límite de {n} armas personalizadas alcanzado', { n: 50 }), 'error');
  };

  const isOwnClass = character.clase === forge.claseRequerida;

  return (
    <Card title={t('Simulador de la caja')}>
      <p className="text-base text-zinc-300 mb-4">
        {t('Armá el arma como en la caja del juego: un modificador por grupo. A la derecha se ve cómo queda mejorada a {material} y con los elevables al máximo.', { material: t(forge.maxMaterial) })}
      </p>

      <div className="grid gap-3 sm:grid-cols-2 mb-4">
        <Select
          label={t('Ítem base')}
          value={baseId}
          onChange={(e) => setBaseId(e.target.value)}
          disabled={!base}
          options={base
            ? forge.bases.map((b) => ({ value: b.id, label: `${b.nombre} (${b.nivel})`, group: b.tipoItem }))
            : [{ value: '', label: t('Todavía no hay armas cargadas') }]}
        />
        <div>
          <span className="block text-sm font-medium text-zinc-300 mb-1">{t('Rareza')}</span>
          <div className="inline-flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5" role="group" aria-label={t('Rareza')}>
            {FORGE_RARITIES.map((r) => (
              <button
                key={r.name}
                onClick={() => changeRareza(r.name)}
                aria-pressed={rareza === r.name}
                className={`px-3 py-1.5 rounded text-base font-medium transition-colors cursor-pointer ${
                  rareza === r.name ? 'bg-amber-900/30 text-amber-300' : 'text-zinc-300 hover:text-zinc-100'
                }`}
              >
                {t(r.name)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2.5 mb-2">
        {activeSlots.map(({ slot, i }, n) => {
          const picked = slot.options.find((o) => o.id === picks[i]);
          const canElevate = !!picked && (elevables[i] || usedElevables < maxElevables);
          return (
            <div key={i} className="flex items-end gap-3">
              <div className="flex-1 min-w-0">
              <Select
                label={`${t('Modificador {n}', { n: n + 1 })} · ${t(slot.label)}`}
                value={picks[i]}
                onChange={(e) => setPick(i, e.target.value)}
                options={[
                  { value: '', label: t('Seleccionar modificador') },
                  ...slot.options.map((o) => ({
                    value: o.id,
                    label: `${t(o.label)} ${formatForgeValue(o, o.base)} → ${formatForgeValue(o, o.max)}`,
                  })),
                ]}
              />
              </div>
              <label
                className={`flex items-center gap-1.5 pb-2 text-base whitespace-nowrap ${canElevate ? 'text-zinc-200 cursor-pointer' : 'text-zinc-500'}`}
                title={!picked ? t('Elegí un modificador primero') : !canElevate ? t('Ya marcaste {n} elevables', { n: maxElevables }) : undefined}
              >
                <input
                  type="checkbox"
                  className="accent-amber-500 cursor-pointer disabled:cursor-not-allowed"
                  checked={elevables[i]}
                  disabled={!canElevate}
                  onChange={() => toggleElevable(i)}
                />
                {t('Elevable')}
              </label>
            </div>
          );
        })}
      </div>
      <p className="text-sm text-zinc-400 mb-5">
        {t('Elevables: {usados} de {max}.', { usados: usedElevables, max: maxElevables })}
        {rareza === 'Épica' && ` ${t('La Épica no tiene el modificador extra de la Legendaria.')}`}
      </p>

      {!base || !boxWeapon || !maxWeapon ? (
        <div className="rounded-lg border border-dashed border-zinc-700 p-4 text-base text-zinc-300">
          {t('Las armas de esta caja se agregan más adelante. Por ahora se pueden ver los modificadores y sus valores.')}
        </div>
      ) : (
      <div className="grid gap-4 md:grid-cols-2">
        <ForgeColumn
          title={t('Como sale de la caja')}
          forge={forge} base={base} rareza={rareza} mods={mods} slotsCount={activeSlots.length}
          weapon={boxWeapon} atMax={false} onSave={() => save(boxWeapon)} t={t} character={character}
        />
        <ForgeColumn
          title={t('Al máximo')}
          subtitle={t('{material} y elevables al tope', { material: t(forge.maxMaterial) })}
          forge={forge} base={base} rareza={rareza} mods={mods} slotsCount={activeSlots.length}
          weapon={maxWeapon} atMax onSave={() => save(maxWeapon)} t={t} character={character}
        />
      </div>
      )}

      <p className="text-sm text-zinc-400 mt-3">
        {isOwnClass
          ? t('El resumen usa los atributos de tu personaje.')
          : t('El resumen usa los atributos de tu personaje, que no es {clase}: los números no van a servir de mucho.', { clase: t(forge.claseRequerida) })}
      </p>
    </Card>
  );
}

function ForgeColumn({
  title, subtitle, forge, base, rareza, mods, slotsCount, weapon, atMax, onSave, t, character,
}: {
  title: string; subtitle?: string; forge: ForgeBox; base: ForgeBase; rareza: ForgeRarity;
  mods: PickedMod[]; slotsCount: number; weapon: Omit<Weapon, 'id' | 'createdAt'>; atMax: boolean;
  onSave: () => void; t: TFunction; character: ReturnType<typeof useCharacter>['character'];
}) {
  const calc = useMemo(
    () => calcWeaponDamage({ ...weapon, id: 'forge-preview', createdAt: '' }, character, null),
    [weapon, character],
  );
  const material = atMax ? forge.maxMaterial : base.material;

  return (
    <div className="flex flex-col">
      <div className="mb-2">
        <div className="text-base font-semibold text-zinc-100">{title}</div>
        <div className="text-sm text-zinc-400 h-4">{subtitle}</div>
      </div>

      {/* Tooltip con el mismo orden que el del juego */}
      <div className="rounded-lg border border-sky-900/60 bg-slate-900/80 p-3 text-base leading-relaxed tabular-nums flex-1">
        <div className="font-semibold text-orange-400">{base.nombre} ({base.nivel})</div>
        <div className="text-orange-400/90 mb-2">{t('de {material}', { material: t(material) })} ({t(base.calidad)})</div>
        <div className="text-zinc-100">{t('Daño')} (+{weapon.bonusAtributo}):</div>
        <div className="text-zinc-100 mb-1">
          {Object.entries(base.tiposDano).map(([tipo, [min, max]]) => (
            <span key={tipo} className="mr-3 inline-flex items-center gap-1">
              <DamageText type={tipo as DamageTypeName} text={t(DAMAGE_TYPE_LABELS[tipo as DamageTypeName])} /> <b>{min}-{max}</b>
            </span>
          ))}
        </div>
        <div className="text-zinc-200">{t('Categoría')}: {t(base.tipoItem)}</div>
        <div className="text-zinc-200">{t('Velocidad de ataque')}: {t(VELOCIDAD_LABELS[base.velocidad])}</div>
        <div className="text-zinc-200">{t('Rango')}: {base.rango}</div>
        <div className="text-zinc-200">{t('Durabilidad')}: {base.durabilidad}</div>
        <div className="text-zinc-200">{t('Peso')}: {base.peso} Kgs</div>
        <div className="text-zinc-200">{t('Ítem nivel')} {base.nivel}</div>
        <div className="text-zinc-200 mb-2">{t('Requiere {clase} nivel {n}', { clase: t(forge.claseRequerida), n: base.nivel })}</div>

        <div className="text-sky-200">{t('Chance de crítico')} +{forge.critFijo}%</div>
        {mods.map(({ option: o, elevable }) => {
          const v = atMax && elevable ? o.max : o.base;
          return (
            <div key={o.id} className={atMax && elevable ? 'text-amber-300' : 'text-sky-200'}>
              {t(o.label)} {formatForgeValue(o, v)}
              {elevable && !atMax && <span className="text-sky-400/80"> ({t('Elevable a {v}', { v: formatForgeValue(o, o.max) })})</span>}
            </div>
          );
        })}
        {Array.from({ length: slotsCount - mods.length }, (_, k) => (
          <div key={`empty-${k}`} className="text-zinc-400">{t('Modificador vacío')}</div>
        ))}
        <div className={`mt-2 ${rareza === 'Legendaria' ? 'text-amber-500' : 'text-purple-400'}`}>{t(rareza)}</div>
        <div className="text-zinc-300">{t('Vinculado al personaje')}</div>
      </div>

      {/* Resumen como en Armas */}
      <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-900 p-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <Badge variant={rarezaToBadgeVariant(rareza)}>{t(rareza)}</Badge>
          <Button size="sm" variant={atMax ? 'primary' : 'secondary'} onClick={onSave}>{t('Guardar en Mis armas')}</Button>
        </div>
        <div className="grid grid-cols-5 gap-2 text-center">
          <Stat label={t('Daño')} value={`${calc.danoMin}-${calc.danoMax}`} />
          <Stat label={t('Promedio')} value={calc.danoPromedio} />
          <Stat label={t('DPS')} value={calc.dpsEfectivo} accent />
          <Stat label={t('Crit')} value={`${calc.critTotalPct}%`} />
          <Stat label={t('Vel')} value={`${calc.velEfectiva}s`} />
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div>
      <div className="text-sm text-zinc-400">{label}</div>
      <div className={`text-base font-semibold ${accent ? 'text-amber-300' : 'text-zinc-100'}`}>{value}</div>
    </div>
  );
}
