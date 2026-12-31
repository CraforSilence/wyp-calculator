'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Badge, rarezaToBadgeVariant } from '@/components/ui/Badge';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import { CRAFT_FAMILIES, craftDamage, familyQualities, familyRarities, rarityIgnored, type CraftFamily, type CraftMaterial } from '@/data/crafting';
import { RARITY_THEME, canShareImage, craftImageFileName, materialTheme, renderCraftImage, shareOrDownload } from '@/lib/craftImage';
import { useToast } from '@/components/ui/Toast';

export default function CrafteoPage() {
  const t = useT();
  const [familyId, setFamilyId] = useState<CraftFamily['id']>('guerrero');
  const family = CRAFT_FAMILIES.find((f) => f.id === familyId)!;
  // Una pestaña por label; Báculos (Madera / Metal) y Armaduras (Metal / Tela) tienen dos familias que se eligen abajo
  const tabs = CRAFT_FAMILIES.filter((f, i) => CRAFT_FAMILIES.findIndex((g) => g.label === f.label) === i);
  const variants = CRAFT_FAMILIES.filter((f) => f.label === family.label && f.variant);

  return (
    <div className="max-w-4xl xl:max-w-none">
      <PageHeader
        title={t('Crafteo')}
        description={t('Bonus (+X) que sale en el tooltip de un arma o armadura crafteada, según material, calidad y rareza.')}
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      {/* Mismo selector que Comparar armas / armaduras */}
      <nav className="inline-flex max-w-full flex-wrap rounded-md border border-zinc-800 bg-zinc-900 p-0.5" aria-label={t('Qué tabla ver')}>
        {tabs.map((f) => {
          const active = f.label === family.label;
          return (
            <button
              key={f.id}
              onClick={() => setFamilyId(f.id)}
              aria-pressed={active}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded text-base font-medium transition-colors cursor-pointer ${
                active ? 'bg-amber-900/30 text-amber-300' : 'text-zinc-300 hover:text-zinc-100'
              }`}
            >
              <img src={f.icon} alt="" className="w-4 h-4" />
              {t(f.label)}
            </button>
          );
        })}
      </nav>
        <ShareImageButton family={family} t={t} label={t('Descargar todas')} />
      </div>

      {variants.length > 1 && (
        <nav className="mb-3 inline-flex max-w-full flex-wrap rounded-md border border-zinc-800 bg-zinc-900 p-0.5" aria-label={t('Tipo de material')}>
          {variants.map((v) => {
            const active = v.id === familyId;
            return (
              <button
                key={v.id}
                onClick={() => setFamilyId(v.id)}
                aria-pressed={active}
                className={`px-3.5 py-1 rounded text-base font-medium transition-colors cursor-pointer ${
                  active ? 'bg-zinc-700/70 text-zinc-100' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {t(v.variant!)}
              </button>
            );
          })}
        </nav>
      )}

      <div key={family.id} className="space-y-2 xl:space-y-4">
        <FormulaCard family={family} t={t} />
        {/* En pantallas grandes, de a dos por fila */}
        <div className="space-y-2 xl:grid xl:grid-cols-2 xl:gap-4 xl:space-y-0">
          {family.materials.map((m) => (
            <MaterialTable key={m.name} family={family} material={m} t={t} />
          ))}
        </div>
      </div>

      {family.estimatedQualities.length > 0 && (
        <p className="text-base text-zinc-400 mt-3">
          <span className="text-zinc-300">*</span>{' '}
          {family.stat === 'Armadura'
            ? t('Estimado: todavía no vimos ninguna armadura de esa calidad o material en el juego, el valor sale solo de la fórmula.')
            : t('Estimado: todavía no vimos ningún arma de esa calidad o material en el juego, el valor sale solo de la fórmula.')}
        </p>
      )}
    </div>
  );
}

function FormulaCard({ family, t }: { family: CraftFamily; t: TFunction }) {
  const chip = 'inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-base text-zinc-200';
  const label = 'w-24 shrink-0 text-base text-zinc-400';
  const noRarity = rarityIgnored(family);
  return (
    <Card>
      <div className="font-mono text-lg text-zinc-100">
        {t(family.stat ?? 'Daño')} = {t('material')} + {t('calidad')}{noRarity ? '' : ` + ${t('rareza')}`}
      </div>
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={label}>{t('Material')}</span>
          {family.materials.map((m) => (
            <span key={m.name} className={chip}>{t(m.name)} <b className="text-zinc-100">{m.base}</b></span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={label}>{t('Calidad')}</span>
          {familyQualities(family).map((q) => (
            <span key={q.name} className={chip}>
              {t(q.name)} <b className="text-zinc-100">+{q.bonus}</b>
              {family.estimatedQualities.includes(q.name) && '*'}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={label}>{t('Rareza')}</span>
          {noRarity && <span className="text-base text-zinc-300">{t('No cambia el bonus: Mágica, Épica y Legendaria dan lo mismo.')}</span>}
          {!noRarity && familyRarities(family).map((r) => (
            <Badge
              key={r.name}
              variant={rarezaToBadgeVariant(r.name)}
              // Mágica va en verde en Crafteo (como en el juego), igual que la fila de la tabla
              className={`!text-base !px-2.5 !py-1 ${r.name === 'Mágica' ? '!bg-green-900/50 !text-green-400 !border-green-700/50' : ''}`}
            >
              {t(r.name)} <b className="ml-1">+{r.bonus}</b>
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}

/** Genera el PNG (una tabla o todas las de la familia) y lo descarga, o lo comparte en celular. */
function ShareImageButton({ family, material, t, label }: { family: CraftFamily; material?: CraftMaterial; t: TFunction; label?: string }) {
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const fileName = craftImageFileName(family, material);
  // En celular: la imagen ya generada, esperando el segundo toque para compartir (cambia de tabla = se descarta)
  const [ready, setReady] = useState<{ blob: Blob; fileName: string } | null>(null);
  const pending = ready?.fileName === fileName ? ready : null;
  const title = pending
    ? t('Imagen lista: tocá para compartir')
    : material ? t('Descargar imagen de esta tabla') : t('Descargar imagen con todas las tablas');
  async function onClick() {
    if (busy) return;
    if (pending) {
      // Segundo toque: compartir sin esperas antes, así el navegador lo cuenta como gesto del usuario
      setReady(null);
      void shareOrDownload(pending.blob, pending.fileName, true);
      return;
    }
    setBusy(true);
    try {
      const blob = await renderCraftImage(family, material ? [material] : family.materials, t);
      if (canShareImage(blob, fileName)) {
        setReady({ blob, fileName });
        toast(t('Imagen lista: tocá de nuevo para compartir'), 'success');
      } else {
        await shareOrDownload(blob, fileName);
      }
    } catch (e) {
      console.error(e);
      toast(t('No se pudo generar la imagen en este navegador'), 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      title={title}
      aria-label={title}
      className={
        label
          ? 'inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-base text-zinc-300 hover:text-amber-300 hover:border-amber-800/60 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait'
          : 'shrink-0 rounded p-1.5 opacity-70 hover:opacity-100 hover:bg-black/20 transition cursor-pointer disabled:cursor-wait'
      }
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={busy ? 'animate-pulse' : pending ? 'text-emerald-400' : ''}>
        <path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
      </svg>
      {pending ? (label ? t('Compartir') : null) : label}
    </button>
  );
}

function MaterialTable({ family, material, t }: { family: CraftFamily; material: CraftMaterial; t: TFunction }) {
  // Al pasar el mouse por una celda se marcan su fila y su columna
  const [hover, setHover] = useState<{ r: number; q: number } | null>(null);
  const index = family.materials.indexOf(material);
  const isLast = index === family.materials.length - 1;
  const quals = familyQualities(family);
  const rars = familyRarities(family);

  return (
    <div className="animate-fade-in-up">
      <div className="flex flex-col overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
        {/* Barra con el material encima de la tabla */}
        <div
          className={`flex items-center gap-3 pl-4 pr-2 py-2 bg-gradient-to-r border-b ${materialTheme(family, material).cls}`}
        >
          <div className="flex-1 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-3 gap-y-0.5">
            <span className="text-xl font-semibold uppercase tracking-wide leading-tight">{t(material.name)}</span>
            {(material.note || material.estimated) && (
              <span className="text-sm font-normal opacity-75">
                {material.note
                  ? `${material.estimated ? '* ' : ''}${t(material.note)}`
                  : `* ${t('Sin datos todavía, sale de la fórmula.')}`}
              </span>
            )}
          </div>
          <ShareImageButton family={family} material={material} t={t} />
        </div>

        <div className="flex-1 overflow-x-auto">
          {/* table-fixed + anchos iguales: las columnas quedan alineadas entre todas las tablas.
              En celular cada columna mide lo que su título, para que entren las cinco calidades. */}
          <table className="w-full sm:min-w-[34rem] sm:table-fixed text-base sm:text-lg tabular-nums" onMouseLeave={() => setHover(null)}>
            <colgroup>
              <col className="sm:w-32" />
              {quals.map((q) => <col key={q.name} />)}
            </colgroup>
            <thead>
              <tr className="bg-zinc-950/60 text-[12px] sm:text-sm sm:uppercase tracking-tight sm:tracking-wider xl:tracking-normal">
                <th className="py-2 pl-2 pr-0 sm:px-3 text-left font-medium text-zinc-500">{t('Rareza')}</th>
                {quals.map((q, qi) => (
                  <th
                    key={q.name}
                    className={`py-2 px-0.5 sm:px-2 text-center font-medium transition-colors ${hover?.q === qi ? 'text-amber-300' : 'text-sky-300/80'}`}
                  >
                    {t(q.name)}
                    {family.estimatedQualities.includes(q.name) && '*'}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rars.map((r, ri) => {
                const style = RARITY_THEME[r.name];
                return (
                  <tr key={r.name} className={`${style.row} border-t border-black/30`}>
                    <td className={`py-3 pl-2 pr-0 sm:px-3 font-bold sm:uppercase sm:tracking-wide text-xs sm:text-base ${style.label}`}>{t(r.name)}</td>
                    {quals.map((q, qi) => {
                      const estimated = material.estimated || family.estimatedQualities.includes(q.name);
                      const isCell = hover?.r === ri && hover?.q === qi;
                      const inLine = hover !== null && (hover.r === ri || hover.q === qi);
                      return (
                        <td
                          key={q.name}
                          onMouseEnter={() => setHover({ r: ri, q: qi })}
                          className={`py-3 px-0 sm:px-2 text-center transition-colors ${
                            isCell
                              ? 'bg-amber-400/20 text-amber-200 font-semibold'
                              : `${inLine ? 'bg-white/5' : ''} ${estimated ? 'text-zinc-400 italic' : 'text-zinc-100'}`
                          }`}
                        >
                          (+{craftDamage(family, material.base, q.bonus, r.bonus)})
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Flecha al material siguiente (la tabla se lee de arriba hacia abajo) */}
      {!isLast && (
        <div className="flex xl:hidden justify-center -mb-1 pt-1 text-red-700" aria-hidden>
          <svg width="22" height="14" viewBox="0 0 22 14" fill="currentColor"><path d="M0 0h22L11 14z" /></svg>
        </div>
      )}
    </div>
  );
}
