'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useCharacter } from '@/hooks/useCharacter';
import { useWeapons } from '@/hooks/useWeapons';
import { useJewelry } from '@/hooks/useJewelry';
import { useBuildWeapon } from '@/hooks/useBuildWeapon';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { calcWeaponDamage, critHitAvg, isBow } from '@/lib/engine/damage';
import { PageHeader } from '@/components/layout/PageHeader';
import { CompareTabs } from '@/components/comparison/CompareTabs';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { WeaponPicker } from '@/components/comparison/WeaponPicker';
import { AddSlot, MAX_COMPARE, NeedOneMore, OnOffSwitch, PickerBox, RankBars, Verdict } from '@/components/comparison/CompareParts';
import { CompareCard } from '@/components/comparison/CompareCard';
import { WeaponCompareModal, type CompareModalMode } from '@/components/comparison/CompareItemModals';
import { WeaponAbility, weaponAbilityKind, weaponAbilityValue } from '@/components/weapons/WeaponAbility';
import { ImportModal } from '@/components/ui/ImportModal';
import { useToast } from '@/components/ui/Toast';
import { useShare } from '@/components/ui/ShareProvider';
import { useShareImport, COMPARE_SELECTED_KEY } from '@/hooks/useShareImport';
import { bestFlags } from '@/lib/compareFlags';
import { stripWeapon } from '@/lib/share';
import type { ComparePayload } from '@/lib/share';
import { useT, rich } from '@/i18n/I18nProvider';

const SELECTED_KEY = COMPARE_SELECTED_KEY;

/** Que significa cada dato, para el glosario plegable. */
const GLOSSARY: { term: string; text: string }[] = [
  { term: 'DPS efectivo', text: 'Daño por segundo: daño promedio por golpe × golpes por segundo, con el crítico incluido. Es el mejor número para decidir qué arma rinde más en una pelea.' },
  { term: 'Promedio', text: 'Lo que hace un golpe en promedio, entre el mínimo y el máximo. Sirve para ver qué arma pega más fuerte por golpe.' },
  { term: 's/g y g/s', text: 's/g = segundos por golpe (menos es más rápido). g/s = golpes por segundo (más es más rápido). Incluyen la velocidad de ataque del arma y sus muescas.' },
  { term: 'Crítico', text: 'Chance de pegar crítico y por cuánto multiplica el golpe (x1.5 = 50% más).' },
  { term: 'Prom. crít.', text: 'Lo que hace en promedio un golpe crítico: el promedio por el multiplicador. El daño especial de gemas no se multiplica. Sirve para ver cuánto pega cuando entra el crítico.' },
  { term: 'Especial (esp.)', text: 'Daño de gemas o muescas: el enemigo solo lo reduce con su factor de protección (PF), no con toda la armadura.' },
  { term: 'Habilidad', text: 'Golpe especial de la categoría: Riposte (lanzas), Impacto Vigoroso (mazas y martillos), Cruz del Sur (espadas y hachas). Solo se compara entre armas con la misma habilidad.' },
];

function HowToStep({ n, done, title, text }: { n: number; done: boolean; title: string; text: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className={`shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-full text-sm font-semibold ${done ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'}`}>
        {done ? '✓' : n}
      </span>
      <div className="min-w-0">
        <p className="text-base font-medium text-zinc-100">{title}</p>
        <p className="text-sm text-zinc-300">{text}</p>
      </div>
    </div>
  );
}

export default function CompararPage() {
  const t = useT();
  const { character } = useCharacter();
  const { weapons, updateWeapon } = useWeapons();
  // Ficha o formulario abierto en un modal, sin salir de Comparar
  const [modal, setModal] = useState<{ id: string; mode: CompareModalMode } | null>(null);
  const { jewelry } = useJewelry();
  const [storedIds, setSelectedIds] = useLocalStorage<string[]>(SELECTED_KEY, []);
  // Por defecto arma contra arma, sin joyeria (igual que en /armas)
  const [withJewelry, setWithJewelry] = useLocalStorage<boolean>('regnum-compare-with-jewelry', false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [showImport, setShowImport] = useState(false);
  const { toast } = useToast();
  const { share } = useShare();
  const { importShare } = useShareImport();
  const hasJewelry = Object.values(jewelry).some((p) => p.bonuses.length > 0);
  const applyJewelry = withJewelry && hasJewelry;
  // Flechas del Build: solo las usan los arcos. Apagado por defecto, como la joyería
  const { arrows, hasArrows } = useBuildWeapon();
  const [withArrows, setWithArrows] = useLocalStorage<boolean>('regnum-compare-with-arrows', false);
  const applyArrows = withArrows && hasArrows;

  const allResults = useMemo(
    () => weapons.map((w) => ({ weapon: w, result: calcWeaponDamage(w, character, applyJewelry ? jewelry : null, applyArrows && isBow(w) ? arrows : null) })),
    [weapons, character, applyJewelry, jewelry, applyArrows, arrows],
  );

  // Respeta el orden en que se agregaron e ignora ids de armas borradas
  const selected = useMemo(
    () => storedIds
      .map((id) => allResults.find((r) => r.weapon.id === id))
      .filter((r): r is (typeof allResults)[number] => Boolean(r))
      .slice(0, MAX_COMPARE),
    [allResults, storedIds],
  );
  const selectedIds = selected.map((s) => s.weapon.id);
  // La opción de flechas aparece solo si sirve. Encendida se muestra siempre, para poder apagarla
  const showArrows = character.clase === 'Arquero' || applyArrows || selected.some((s) => isBow(s.weapon));

  // Los ids de armas ocultas se conservan (vuelven si se desocultan); solo cuentan las visibles para el limite
  const toggleWeapon = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      const visibles = prev.filter((x) => allResults.some((r) => r.weapon.id === x));
      if (visibles.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  };

  const { bestDps, bestProm, flags } = useMemo(() => {
    // La habilidad solo se compara si todas las armas tienen la misma (Riposte vs Riposte, etc.)
    const kinds = new Set(selected.map((s) => weaponAbilityKind(s.result)));
    const abilityComparable = kinds.size === 1 && !kinds.has(null);
    const { top, flags } = bestFlags(selected, (s) => s.weapon.id, {
      dps: (s) => s.result.dpsEfectivo,
      prom: (s) => s.result.danoPromedio,
      vel: (s) => s.result.golpesPorSeg,
      crit: (s) => s.result.critTotalPct,
      critHit: (s) => critHitAvg(s.result),
      ability: (s) => (abilityComparable ? weaponAbilityValue(s.result) : null),
    });
    return { bestDps: top.dps, bestProm: top.prom, flags };
  }, [selected]);

  const byDps = [...selected].sort((a, b) => b.result.dpsEfectivo - a.result.dpsEfectivo);
  const byProm = [...selected].sort((a, b) => b.result.danoPromedio - a.result.danoPromedio);
  const rankOf = (id: string) => byDps.findIndex((s) => s.weapon.id === id) + 1;
  const dpsDiff = (dps: number) => (bestDps > 0 ? ((dps - bestDps) / bestDps) * 100 : 0);
  const fastest = [...selected].sort((a, b) => b.result.golpesPorSeg - a.result.golpesPorSeg)[0];
  const cell = (on: boolean, off = 'text-zinc-200') => (on ? 'text-emerald-400 font-semibold' : off);

  return (
    <div>
      <CompareTabs />
      <PageHeader
        title={t("Comparar")}
        description={t('Poné hasta {n} armas lado a lado y mirá cuál rinde más con tu personaje.', { n: MAX_COMPARE })}
        actions={
          <div className="flex flex-wrap justify-end gap-2">
            {selected.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>{t("Limpiar")}</Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setShowImport(true)}>{t("Importar código")}</Button>
            {selected.length > 0 && (
              <Button
                size="sm"
                onClick={() => share('compare', {
                  weapons: selected.map((s) => stripWeapon(s.weapon)),
                  character,
                } satisfies ComparePayload)}
              >
                {t("Compartir comparativo")}
              </Button>
            )}
          </div>
        }
      />

      <ImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        expectedType="compare"
        onImport={(result) => toast(importShare(result).message, 'success')}
      />

      {/* Como se usa y con que se calcula */}
      <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <HowToStep n={1} done={selected.length >= 2} title={t("Elegí 2 o más armas")} text={t("Buscalas en la lista de abajo y tocá +.")} />
          <HowToStep n={2} done={false} title={t("Mirá el veredicto")} text={t("Te dice cuál rinde más por segundo, cuál pega más fuerte y cuál es más rápida.")} />
          <HowToStep n={3} done={false} title={t("Revisá el detalle")} text={t("Cada tarjeta y el cuadro muestran de dónde sale cada número. En verde, el mejor.")} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-3 border-t border-amber-500/20">
          <span className="text-sm text-zinc-300">{t("Calcular con:")}</span>
          <OnOffSwitch
            on={applyJewelry} onChange={setWithJewelry} disabled={!hasJewelry}
            offLabel={t("Solo el arma")} onLabel={t("Con mi joyería")}
            title={hasJewelry ? t("Suma los bonus de tus anillos y amuleto del Build") : t("Cargá tu joyería en el Build (paso 2) para usar esta opción")}
          />
          <span className="text-sm text-zinc-400">
            {t(applyJewelry
              ? t('Incluye los bonus de tu joyería del Build.')
              : hasJewelry
                ? t('Arma contra arma con los atributos de tu personaje, sin joyería.')
                : 'Arma contra arma con los atributos de tu personaje. No tenés joyería cargada en el Build.')}
          </span>
        </div>
        {showArrows && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-sm text-zinc-300">{t("Flechas:")}</span>
            <OnOffSwitch
              on={applyArrows} onChange={setWithArrows} disabled={!hasArrows}
              offLabel={t("Sin flechas")} onLabel={t("Con mis flechas")}
            />
            <span className="text-sm text-zinc-400">
              {applyArrows
                ? t('Los arcos suman tus flechas del Build ({flechas}).', { flechas: arrows.nombre })
                : hasArrows
                  ? t('Los arcos se calculan solos, sin tus flechas.')
                  : <>{t('No tenés flechas cargadas.')} <Link href="/build" className="text-amber-400 underline hover:text-amber-300">{t('Cargalas en el Build con un Arquero')}</Link></>}
            </span>
          </div>
        )}
        <details className="group">
          <summary className="cursor-pointer select-none list-none text-sm text-amber-400/90 hover:text-amber-300 inline-flex items-center gap-1">
            <span className="transition-transform group-open:rotate-90">▸</span> {t('¿Qué significa cada dato?')}
          </summary>
          <dl className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 text-sm">
            {GLOSSARY.map((g) => (
              <div key={g.term}>
                <dt className="inline font-semibold text-zinc-100">{t(g.term)}: </dt>
                <dd className="inline text-zinc-300">{t(g.text)}</dd>
              </div>
            ))}
          </dl>
        </details>
      </div>

      {/* Veredicto en palabras */}
      {selected.length >= 2 && (() => {
        const top = byDps[0];
        const second = byDps[1];
        const hardest = byProm[0];
        // Mismo % que muestran las cards: cuanto menos rinde la segunda respecto de la mejor
        const lead = Math.abs(dpsDiff(second.result.dpsEfectivo));
        return (
          <Verdict details={<>
            {hardest.weapon.id !== top.weapon.id ? (
              <li>💪 {rich(t, '{arma} pega más fuerte por golpe (promedio {prom}), pero rinde menos por segundo: conviene para golpes sueltos o habilidades.', { arma: <span className="text-zinc-100">{hardest.weapon.nombre}</span>, prom: hardest.result.danoPromedio })}</li>
            ) : (
              <li>💪 {t('También es la que pega más fuerte por golpe (promedio {prom}).', { prom: hardest.result.danoPromedio })}</li>
            )}
            <li>⏩ {rich(t, 'La más rápida es {arma} ({vel} s por golpe).', { arma: <span className="text-zinc-100">{fastest.weapon.nombre}</span>, vel: fastest.result.velEfectiva })}</li>
          </>}>
            🏆 {rich(t, 'La que más daño hace por segundo es {arma}', { arma: <strong className="text-amber-300">{top.weapon.nombre}</strong> })}
            {lead !== 0
              ? <> ({top.result.dpsEfectivo} DPS). {rich(t, 'La sigue {arma}, que rinde {menos}.', { arma: second.weapon.nombre, menos: <span className="text-emerald-400">{t('{pct}% menos', { pct: lead.toFixed(1) })}</span> })}</>
              : <> ({t('empata con {arma}', { arma: second.weapon.nombre })}).</>}
          </Verdict>
        );
      })()}

      {/* Buscador a lo ancho (se leen los nombres completos) y las cards abajo */}
      <PickerBox title={t("Armas")} count={selected.length}>
        <WeaponPicker
          ref={searchRef}
          items={allResults}
          selectedIds={selectedIds}
          maxSelected={MAX_COMPARE}
          onToggle={toggleWeapon}
        />
      </PickerBox>

      <div className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {selected.map(({ weapon, result }) => (
            <CompareCard
              key={weapon.id}
              weapon={weapon}
              result={result}
              best={flags.get(weapon.id)!}
              rank={selected.length >= 2 ? rankOf(weapon.id) : undefined}
              dpsDiffPct={dpsDiff(result.dpsEfectivo)}
              onRemove={() => toggleWeapon(weapon.id)}
              onView={() => setModal({ id: weapon.id, mode: 'view' })}
              onEdit={() => setModal({ id: weapon.id, mode: 'edit' })}
            />
          ))}
          {selected.length === 0 && allResults.length >= 2 && (() => {
            const top = [...allResults].sort((a, b) => b.result.dpsEfectivo - a.result.dpsEfectivo).slice(0, 3);
            return (
              <div className="sm:col-span-2 lg:col-span-3 xl:col-span-4 rounded-lg border border-amber-600/30 bg-gradient-to-br from-amber-500/10 to-transparent px-4 py-4">
                <p className="text-base font-medium text-zinc-100">{t("¿No sabés por dónde empezar?")}</p>
                <p className="text-sm text-zinc-300 mt-0.5">{t('Compará las {n} armas con más DPS para tu personaje y después cambiá las que quieras.', { n: top.length })}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {top.map(({ weapon, result }) => (
                    <span key={weapon.id} className="rounded border border-zinc-700 bg-zinc-900/80 px-2 py-0.5 text-sm text-zinc-200">
                      {weapon.nombre} <span className="text-amber-300 font-semibold">{result.dpsEfectivo}</span>
                    </span>
                  ))}
                </div>
                <Button size="sm" className="mt-3" onClick={() => setSelectedIds(top.map((dt) => dt.weapon.id))}>
                  {t('Comparar estas {n}', { n: top.length })}
                </Button>
              </div>
            );
          })()}
          <AddSlot label={t("Agregar arma")} count={selected.length} onClick={() => searchRef.current?.focus()} />
        </div>
      </div>

      {selected.length >= 2 && (
        <>
          <Card title={t("Cuadro comparativo")} className="mb-6">
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead>
                  <tr className="border-b border-zinc-800 text-sm text-zinc-400 text-left">
                    <th className="py-2 px-2">#</th>
                    <th className="py-2 px-2">{t("Arma")}</th>
                    <th className="py-2 px-2 text-right">{t("Mín")}</th>
                    <th className="py-2 px-2 text-right">{t("Máx")}</th>
                    <th className="py-2 px-2 text-right" title={t("Daño promedio por golpe")}>{t("Prom.")}</th>
                    <th className="py-2 px-2 text-right" title={t("Chance de crítico")}>{t("Crít. %")}</th>
                    <th className="py-2 px-2 text-right" title={t("Multiplicador del crítico")}>{t("Crít. x")}</th>
                    <th className="py-2 px-2 text-right" title={t("Daño promedio de un golpe crítico")}>{t("Prom. crít.")}</th>
                    <th className="py-2 px-2 text-right" title={t("Segundos por golpe (base del arma ajustada por vel. ataque del arma y muescas)")}>s/g</th>
                    <th className="py-2 px-2 text-right" title={t("Golpes por segundo")}>g/s</th>
                    <th className="py-2 px-2 text-right font-bold text-amber-500">{t("DPS")}</th>
                    <th className="py-2 px-2 text-right" title={t("Diferencia de DPS contra la mejor arma")}>{t("vs mejor")}</th>
                    <th className="py-2 px-2 text-right">{t("Habilidad")}</th>
                  </tr>
                </thead>
                <tbody>
                  {byDps.map(({ weapon, result }) => {
                    const f = flags.get(weapon.id)!;
                    const diff = dpsDiff(result.dpsEfectivo);
                    return (
                      <tr key={weapon.id} className={`border-b border-zinc-800/50 ${f.dps ? 'bg-amber-500/5' : ''}`}>
                        <td className="py-2 px-2 text-zinc-400 tabular-nums">{rankOf(weapon.id)}</td>
                        <td className="py-2 px-2 text-zinc-100">{result.nombre}</td>
                        <td className="py-2 px-2 text-right text-zinc-200">{result.danoMin}</td>
                        <td className="py-2 px-2 text-right text-zinc-200">{result.danoMax}</td>
                        <td className={`py-2 px-2 text-right ${cell(f.prom)}`}>{result.danoPromedio}</td>
                        <td className={`py-2 px-2 text-right ${cell(f.crit)}`}>{result.critTotalPct}%</td>
                        <td className="py-2 px-2 text-right text-zinc-300">x{result.critMult}</td>
                        <td className={`py-2 px-2 text-right ${cell(f.critHit)}`}>{critHitAvg(result)}</td>
                        <td className={`py-2 px-2 text-right ${cell(f.vel, 'text-zinc-300')}`}>{result.velEfectiva}</td>
                        <td className={`py-2 px-2 text-right ${cell(f.vel, 'text-zinc-300')}`}>{result.golpesPorSeg}</td>
                        <td className="py-2 px-2 text-right font-bold text-amber-300">{result.dpsEfectivo}</td>
                        <td className={`py-2 px-2 text-right text-sm ${f.dps ? 'text-emerald-400' : 'text-zinc-400'}`}>
                          {f.dps ? t("🏆 mejor") : diff === 0 ? t("empate") : `${diff.toFixed(1)}%`}
                        </td>
                        <td className={`py-2 px-2 text-right whitespace-nowrap ${f.ability ? 'font-semibold' : ''}`}>
                          <WeaponAbility result={result} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-zinc-500 mt-2">{t("Ordenado por DPS. En verde, el mejor valor de cada columna.")} <span className="text-zinc-400">s/g</span> {t("= segundos por golpe (menos es mejor),")} <span className="text-zinc-400">g/s</span> {t("= golpes por segundo.")}</p>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card title={<span>{t("DPS efectivo")} <span className="text-sm font-normal text-zinc-400">{t("· daño por segundo, el que más importa en una pelea")}</span></span>}>
              <RankBars rows={byDps.map((s) => ({ id: s.weapon.id, name: s.weapon.nombre, value: s.result.dpsEfectivo }))} best={bestDps} textClass="text-amber-300" barClass="bg-amber-600" />
            </Card>

            <Card title={<span>{t("Daño promedio")} <span className="text-sm font-normal text-zinc-400">{t("· lo que hace cada golpe")}</span></span>}>
              <RankBars rows={byProm.map((s) => ({ id: s.weapon.id, name: s.weapon.nombre, value: s.result.danoPromedio }))} best={bestProm} textClass="text-cyan-400" barClass="bg-cyan-600" />
            </Card>
          </div>
        </>
      )}

      {selected.length === 1 && (
        <NeedOneMore>{t("Agregá al menos una arma más para ver el veredicto y el cuadro comparativo.")}</NeedOneMore>
      )}

      {modal && (() => {
        const item = allResults.find((r) => r.weapon.id === modal.id);
        if (!item) return null;
        return (
          <WeaponCompareModal
            key={`${modal.id}-${modal.mode}`}
            weapon={item.weapon}
            result={item.result}
            subclase={character.subclase}
            mode={modal.mode}
            onSave={(data) => { updateWeapon(item.weapon.id, data); toast(t("Arma actualizada"), 'success'); setModal(null); }}
            onClose={() => setModal(null)}
          />
        );
      })()}
    </div>
  );
}
