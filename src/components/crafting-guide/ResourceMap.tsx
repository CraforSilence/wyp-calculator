'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import type { TFunction } from '@/i18n/I18nProvider';
import { MAP_MATERIALS, MAP_SIZE } from '@/data/resource-map';
import { usagesOf } from '@/data/materials';
import { ItemIcon } from './ItemIcon';

const MAP_SRC = '/crafteo/mapa-materiales.webp';

export function ResourceMap({ t }: { t: TFunction }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [zoom, setZoom] = useState(false);
  const active = MAP_MATERIALS.find((m) => m.id === selected);
  // lo que se resalta: lo elegido manda; si no hay nada elegido, lo que está bajo el mouse
  const focus = selected ?? hovered;

  return (
    <>
      <Card>
        <p className="text-base text-zinc-200">
          {t('Dónde se recolecta cada material de crafting. Tocá un material para ver solo sus zonas.')}
        </p>
      </Card>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('Materiales')}>
        {MAP_MATERIALS.map((m) => {
          const on = selected === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setSelected(on ? null : m.id)}
              onMouseEnter={() => setHovered(m.id)}
              onMouseLeave={() => setHovered(null)}
              aria-pressed={on}
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-sm transition-colors cursor-pointer ${
                on ? 'border-amber-500/70 bg-amber-900/30 text-amber-300'
                  : selected ? 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500'
              }`}
            >
              <span className="h-3 w-3 shrink-0 rounded-sm border border-white/40" style={{ background: m.color }} aria-hidden />
              <ItemIcon name={m.name} />
              {t(m.name)}
              <span className="tabular-nums text-zinc-400">{m.zones.length}</span>
            </button>
          );
        })}
        {selected && (
          <button
            onClick={() => setSelected(null)}
            className="rounded border border-zinc-700 px-2 py-1 text-sm text-zinc-300 hover:text-zinc-100 cursor-pointer"
          >
            {t('Ver todos')}
          </button>
        )}
      </div>

      <Card className="overflow-hidden">
        <div className="-m-4">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-3 py-2 text-sm">
            <span className="min-w-0 truncate text-zinc-300">
              {active ? (
                <>
                  <span className="font-semibold text-zinc-100">{t(active.name)}</span>
                  {' · '}{t('{n} zonas', { n: active.zones.length })}
                  {(() => {
                    const uses = usagesOf(active.name).filter((u) => u.kind === 'material');
                    return uses.length > 0 && <> · {t('Se usa para')}: {uses.map((u) => t(u.name)).join(', ')}</>;
                  })()}
                </>
              ) : (
                t('{n} zonas de {m} materiales', {
                  n: MAP_MATERIALS.reduce((a, m) => a + m.zones.length, 0),
                  m: MAP_MATERIALS.length,
                })
              )}
            </span>
            <button
              onClick={() => setZoom((z) => !z)}
              aria-pressed={zoom}
              className="shrink-0 rounded border border-zinc-700 px-2 py-0.5 text-zinc-200 hover:border-zinc-500 cursor-pointer"
            >
              {zoom ? t('Reducir') : t('Ampliar')}
            </button>
          </div>

          <div className={zoom ? 'max-h-[75vh] overflow-auto' : ''}>
            <div className="relative" style={{ width: zoom ? '200%' : '100%', aspectRatio: `${MAP_SIZE.width} / ${MAP_SIZE.height}` }}>
              <img
                src={MAP_SRC}
                alt={t('Mapa del mundo de Regnum')}
                className={`absolute inset-0 h-full w-full select-none transition-[filter] ${focus ? 'brightness-[0.65] saturate-[0.7]' : ''}`}
                draggable={false}
              />
              <svg viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} className="absolute inset-0 h-full w-full">
                {MAP_MATERIALS.map((m) => {
                  const dim = focus !== null && focus !== m.id;
                  return (
                    <g
                      key={m.id}
                      onMouseEnter={() => setHovered(m.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === m.id ? null : m.id)}
                      className="cursor-pointer transition-opacity"
                      style={{ opacity: dim ? (selected ? 0 : 0.15) : 1 }}
                    >
                      <title>{t(m.name)}</title>
                      {/* halo para que también se vean los colores oscuros (carbón, nogal) */}
                      {focus === m.id && m.zones.map((d, i) => (
                        <path
                          key={`h${i}`}
                          d={d}
                          fill="none"
                          stroke="#fbbf24"
                          strokeOpacity={0.7}
                          strokeWidth={7}
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}
                      {m.zones.map((d, i) => (
                        <path
                          key={i}
                          d={d}
                          fill={m.color}
                          fillOpacity={0.82}
                          stroke="#fff"
                          strokeOpacity={focus === m.id ? 1 : 0.7}
                          strokeWidth={focus === m.id ? 2.5 : 1.5}
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}
                    </g>
                  );
                })}
              </svg>
              {/* Crédito: el relevamiento de zonas es trabajo de REDO y no se publica en otro lado */}
              <span className="pointer-events-none absolute bottom-[3%] right-[3%] select-none font-serif text-[clamp(0.7rem,2.2vw,1.1rem)] font-bold tracking-widest text-white/80 [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                By REDO
              </span>
            </div>
          </div>
        </div>
      </Card>

      <p className="text-sm text-zinc-400">
        {t('Las zonas marcan el área donde aparece cada material, no cada punto de recolección.')}{' '}
        {t('Relevamiento de zonas: REDO.')}
      </p>
    </>
  );
}
