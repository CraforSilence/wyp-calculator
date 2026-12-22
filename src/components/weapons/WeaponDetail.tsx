'use client';

import { Badge, rarezaToBadgeVariant } from '@/components/ui/Badge';
import { WeaponSheet } from './WeaponSheet';
import { AbilityTable } from './AbilityTable';
import { WeaponIcon } from '@/components/icons/WeaponIcon';
import { DamageIcon } from '@/components/icons/StatIcons';
import { DAMAGE_TYPE_LABELS, PHYSICAL_DAMAGE_TYPES } from '@/lib/engine/constants';
import type { DamageTypeName, Weapon, WeaponCalcResult } from '@/types/weapon';
import type { Subclase } from '@/types/character';
import { useT } from '@/i18n/I18nProvider';

/**
 * Ficha de solo lectura de un arma: sus stats, el daño con tu personaje y las habilidades.
 * La usan Rankings y Armas; cada página pone sus botones en `actions`.
 */
export function WeaponDetail({ weapon, result, subclase, actions }: {
  weapon: Weapon;
  result: WeaponCalcResult;
  subclase: Subclase;
  actions?: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5 flex-wrap -mt-1">
        <Badge variant={rarezaToBadgeVariant(weapon.rareza)}>{t(weapon.rareza)}</Badge>
        <span className="text-sm text-zinc-400">
          {t(weapon.clase)} &middot; <WeaponIcon subcategoria={weapon.subcategoria} /> {t(weapon.subcategoria)} &middot; {t(weapon.velocidad)}
        </span>
      </div>

      <WeaponSheet weapon={weapon} />

      {(() => {
        const r = result;
        const ability = r.riposteDmg
          ? { label: 'Riposte', value: String(r.riposteDmg), color: 'text-red-400' }
          : r.impactoVigoroso
            ? { label: 'Impacto', value: `${r.impactoVigoroso.min}–${r.impactoVigoroso.max}`, color: 'text-orange-400' }
            : r.cruzDelSur
              ? { label: 'Cruz del Sur', value: `${r.cruzDelSur.min}–${r.cruzDelSur.max}`, color: 'text-sky-400' }
              : null;
        const tiles: { label: string; value: React.ReactNode; sub?: string; color?: string }[] = [
          { label: 'Daño', value: `${r.danoMin}–${r.danoMax}` },
          { label: 'Promedio', value: r.danoPromedio },
          { label: 'DPS', value: r.dpsEfectivo, color: 'text-amber-300' },
          { label: 'Crítico', value: `${r.critTotalPct}%`, sub: `x${r.critMult}` },
          { label: 'Velocidad', value: `${r.velEfectiva}s`, sub: `${r.golpesPorSeg} g/s` },
          ability
            ? { label: ability.label, value: ability.value, color: ability.color }
            : { label: 'Habilidad', value: '—', color: 'text-zinc-500' },
        ];
        return (
          <div
            className="rounded-md border border-zinc-700/70 bg-zinc-950/70 px-3 py-2.5"
            title={t("Calculado con los atributos de tu personaje y tu joyería")}
          >
            <span className="text-sm uppercase tracking-wider text-amber-500/80 font-semibold">{t("Con tu personaje")}</span>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {tiles.map((dt) => (
                <div key={dt.label} className="rounded bg-zinc-900/80 px-1.5 py-1.5 text-center">
                  <div className="text-sm uppercase tracking-wider text-zinc-400">{t(dt.label)}</div>
                  <div className={`text-base font-semibold tabular-nums ${dt.color ?? 'text-zinc-100'}`}>{dt.value}</div>
                  {dt.sub && <div className="text-sm text-zinc-400 tabular-nums">{dt.sub}</div>}
                </div>
              ))}
            </div>

            <div className="mt-2 pt-1.5 border-t border-zinc-800/80">
              <div className="text-sm uppercase tracking-wider text-zinc-500">{t("Desglose por tipo")}</div>
              {(Object.entries(r.desglose) as [DamageTypeName, [number, number]][]).map(([tipo, [min, max]]) => (
                <div key={tipo} className="flex items-baseline justify-between gap-2 py-0.5">
                  <span className="text-sm text-zinc-400 inline-flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${PHYSICAL_DAMAGE_TYPES.includes(tipo) ? 'bg-orange-500' : 'bg-blue-500'}`} />
                    <DamageIcon type={tipo} /> {t(DAMAGE_TYPE_LABELS[tipo] || tipo)}
                  </span>
                  <span className="text-base text-zinc-100 tabular-nums">{min === max ? min : `${min} – ${max}`}</span>
                </div>
              ))}
              {(Object.entries(r.specialDamagePerType) as [DamageTypeName, number][]).filter(([, v]) => v > 0).map(([tipo, v]) => (
                <div key={`esp-${tipo}`} className="flex items-baseline justify-between gap-2 py-0.5" title={t("Daño especial de gemas: solo lo reduce el factor de protección (PF)")}>
                  <span className="text-sm text-zinc-400 inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    <DamageIcon type={tipo} /> {t(DAMAGE_TYPE_LABELS[tipo] || tipo)}
                    <span className="text-purple-400/80">{t('especial')}</span>
                  </span>
                  <span className="text-base text-purple-300 tabular-nums">+{v}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      <div className="rounded-md border border-zinc-700/70 bg-zinc-950/70 px-3 py-2.5">
        <span className="text-sm uppercase tracking-wider text-amber-500/80 font-semibold">{t("Habilidades con esta arma")}</span>
        <div className="mt-1.5">
          <AbilityTable weapon={weapon} calc={result} subclase={subclase} compact />
        </div>
      </div>

      {actions}
    </div>
  );
}
