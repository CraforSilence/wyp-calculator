/**
 * Imagen PNG de las tablas de crafteo para compartir (una tabla o todas las de una familia).
 * Se dibuja a mano en un canvas con los mismos colores de la página, así no depende de librerías
 * que copien el DOM. Lleva el logo y la dirección de la web al pie.
 */
import { ANY_RARITY, craftDamage, familyQualities, familyRarities, rarityIgnored, type CraftFamily, type CraftMaterial } from '@/data/crafting';
import type { TFunction } from '@/i18n/I18nProvider';

export const SITE_URL = 'wypforge.vercel.app';

/** Colores de cada rareza: clases para la página y hex para el canvas (mismo tono sobre zinc-900). */
export const RARITY_THEME: Record<string, { row: string; label: string; rowHex: string; labelHex: string }> = {
  'Mágica': { row: 'bg-green-900/45', label: 'text-green-400', rowHex: '#163223', labelHex: '#4ade80' },
  'Épica': { row: 'bg-purple-900/45', label: 'text-purple-400', rowHex: '#351a4c', labelHex: '#c084fc' },
  'Legendaria': { row: 'bg-amber-800/40', label: 'text-amber-400', rowHex: '#492816', labelHex: '#fbbf24' },
  [ANY_RARITY]: { row: 'bg-zinc-800/50', label: 'text-zinc-300', rowHex: '#222225', labelHex: '#d4d4d8' },
};

type MaterialTheme = { cls: string; from: string; to: string; text: string };

// Barra del material: va de gris (acero/madera) a turquesa (Xymerald)
const MATERIAL_STEPS: MaterialTheme[] = [
  { cls: 'from-zinc-800 to-zinc-900 text-zinc-200 border-zinc-700', from: '#27272a', to: '#18181b', text: '#e4e4e7' },
  { cls: 'from-slate-700/80 to-slate-900 text-slate-100 border-slate-600/50', from: '#2f3a4b', to: '#0f172a', text: '#f1f5f9' },
  { cls: 'from-sky-900/70 to-slate-900 text-sky-100 border-sky-800/50', from: '#133a53', to: '#0f172a', text: '#e0f2fe' },
  { cls: 'from-cyan-900/70 to-slate-900 text-cyan-100 border-cyan-800/50', from: '#183f4d', to: '#0f172a', text: '#cffafe' },
];
const XYMERALD: MaterialTheme = {
  cls: 'from-teal-700/70 to-teal-900/60 text-teal-100 border-teal-600/40', from: '#145f5a', to: '#173a38', text: '#ccfbf1',
};

export function materialTheme(family: CraftFamily, material: CraftMaterial): MaterialTheme {
  if (material.name.includes('Xymerald')) return XYMERALD;
  const index = family.materials.indexOf(material);
  return MATERIAL_STEPS[Math.max(0, Math.min(index, MATERIAL_STEPS.length - 1))];
}

// Medidas en px CSS (se dibuja al doble para que se vea nítida)
const SCALE = 2;
const W = 880;
const PAD = 24;
const BAR_H = 44;
const HEAD_H = 34;
const ROW_H = 46;
const tableHeight = (family: CraftFamily) => BAR_H + HEAD_H + ROW_H * familyRarities(family).length;
const ARROW_GAP = 22;
const RARITY_COL = 140;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Rectángulo redondeado; a mano en navegadores sin ctx.roundRect (Safari < 16, Firefox < 112). */
function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (typeof ctx.roundRect === 'function') { ctx.roundRect(x, y, w, h, r); return; }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderCraftImage(family: CraftFamily, materials: CraftMaterial[], t: TFunction): Promise<Blob> {
  await document.fonts.ready;
  const [mark, name] = await Promise.all([loadImage('/logo/wypforge-mark.png'), loadImage('/logo/wypforge-name-dark.png')]);
  const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const f = (size: number, weight = 400, italic = false) => `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`;

  const TABLE_H = tableHeight(family);
  const QUALITIES = familyQualities(family);
  const RARITIES = familyRarities(family);
  const stat = family.stat ?? 'Daño';
  const tableName = stat === 'Armadura' ? t('Tabla de armadura') : t('Tabla de daño');
  const hasEstimated = family.estimatedQualities.length > 0 || materials.some((m) => m.estimated);
  const headerH = 72;
  const tablesH = materials.length * TABLE_H + (materials.length - 1) * ARROW_GAP;
  const noteH = hasEstimated ? 30 : 0;
  const footerH = 56;
  const H = PAD + headerH + tablesH + noteH + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = 'middle';
  const spacing = (px: number) => { (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${px}px`; };

  // Fondo
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, W, H);

  // Encabezado
  ctx.textAlign = 'left';
  spacing(0);
  ctx.fillStyle = '#f4f4f5';
  ctx.font = f(24, 700);
  const familyName = family.variant ? `${t(family.label)} (${t(family.variant)})` : t(family.label);
  const title = materials.length === 1
    ? `${tableName} · ${familyName} · ${t(materials[0].name)}`
    : `${tableName} · ${familyName}`;
  ctx.fillText(title, PAD, PAD + 14);
  ctx.fillStyle = '#a1a1aa';
  ctx.font = f(15);
  ctx.fillText(
    rarityIgnored(family)
      ? `${t(stat)} = ${t('material')} + ${t('calidad')}  ·  ${t('La rareza no cambia el bonus.')}`
      : `${t(stat)} = ${t('material')} + ${t('calidad')} + ${t('rareza')}`,
    PAD, PAD + 44,
  );

  const tableW = W - PAD * 2;
  const colW = (tableW - RARITY_COL) / QUALITIES.length;
  let y = PAD + headerH;

  materials.forEach((material, mi) => {
    const x = PAD;
    const theme = materialTheme(family, material);

    ctx.save();
    ctx.beginPath();
    roundRectPath(ctx, x, y, tableW, TABLE_H, 8);
    ctx.clip();
    ctx.fillStyle = '#18181b';
    ctx.fillRect(x, y, tableW, TABLE_H);

    // Barra del material
    const grad = ctx.createLinearGradient(x, 0, x + tableW, 0);
    grad.addColorStop(0, theme.from);
    grad.addColorStop(1, theme.to);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, tableW, BAR_H);
    ctx.fillStyle = theme.text;
    ctx.font = f(20, 600);
    ctx.textAlign = 'left';
    spacing(0.6);
    ctx.fillText(t(material.name).toUpperCase(), x + 16, y + BAR_H / 2 + 1);
    const note = material.note
      ? `${material.estimated ? '* ' : ''}${t(material.note)}`
      : material.estimated ? `* ${t('Sin datos todavía, sale de la fórmula.')}` : '';
    if (note) {
      spacing(0);
      ctx.font = f(13);
      ctx.globalAlpha = 0.75;
      ctx.textAlign = 'right';
      ctx.fillText(note, x + tableW - 16, y + BAR_H / 2 + 1);
      ctx.globalAlpha = 1;
    }

    // Encabezado de calidades
    const hy = y + BAR_H;
    ctx.fillStyle = '#111113';
    ctx.fillRect(x, hy, tableW, HEAD_H);
    ctx.font = f(13, 500);
    spacing(1.2);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#71717a';
    ctx.fillText(t('Rareza').toUpperCase(), x + 12, hy + HEAD_H / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6cb6d9';
    QUALITIES.forEach((q, qi) => {
      const star = family.estimatedQualities.includes(q.name) ? '*' : '';
      ctx.fillText(t(q.name).toUpperCase() + star, x + RARITY_COL + colW * (qi + 0.5), hy + HEAD_H / 2);
    });

    // Filas de rareza
    RARITIES.forEach((r, ri) => {
      const ry = hy + HEAD_H + ri * ROW_H;
      const rt = RARITY_THEME[r.name];
      ctx.fillStyle = rt.rowHex;
      ctx.fillRect(x, ry, tableW, ROW_H);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(x, ry, tableW, 1);

      ctx.textAlign = 'left';
      ctx.font = f(15, 700);
      spacing(0.6);
      ctx.fillStyle = rt.labelHex;
      ctx.fillText(t(r.name).toUpperCase(), x + 12, ry + ROW_H / 2);

      ctx.textAlign = 'center';
      spacing(0);
      QUALITIES.forEach((q, qi) => {
        const estimated = material.estimated || family.estimatedQualities.includes(q.name);
        ctx.font = f(18, 400, estimated);
        ctx.fillStyle = estimated ? '#a1a1aa' : '#f4f4f5';
        const value = craftDamage(family, material.base, q.bonus, r.bonus);
        ctx.fillText(`(+${value})`, x + RARITY_COL + colW * (qi + 0.5), ry + ROW_H / 2);
      });
    });
    ctx.restore();

    // Borde
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    roundRectPath(ctx, x + 0.5, y + 0.5, tableW - 1, TABLE_H - 1, 8);
    ctx.stroke();

    y += TABLE_H;

    // Flecha al material siguiente
    if (mi < materials.length - 1) {
      const cx = W / 2;
      const ay = y + (ARROW_GAP - 11) / 2;
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(cx - 9, ay);
      ctx.lineTo(cx + 9, ay);
      ctx.lineTo(cx, ay + 11);
      ctx.closePath();
      ctx.fill();
      y += ARROW_GAP;
    }
  });

  if (hasEstimated) {
    ctx.textAlign = 'left';
    spacing(0);
    ctx.font = f(13);
    ctx.fillStyle = '#a1a1aa';
    ctx.fillText(`* ${t('Estimado: todavía no vimos ningún arma de esa calidad o material en el juego, el valor sale solo de la fórmula.')}`, PAD, y + 18, W - PAD * 2);
    y += noteH;
  }

  // Pie: logo + dirección de la web
  const fy = y + 14;
  ctx.fillStyle = '#27272a';
  ctx.fillRect(PAD, fy, W - PAD * 2, 1);
  const cy = fy + 22;
  let lx = PAD;
  if (mark) {
    const h = 24;
    const w = (mark.width / mark.height) * h;
    ctx.drawImage(mark, lx, cy - h / 2, w, h);
    lx += w + 8;
  }
  if (name) {
    const h = 15;
    const w = (name.width / name.height) * h;
    ctx.drawImage(name, lx, cy - h / 2, w, h);
  } else {
    ctx.textAlign = 'left';
    ctx.font = f(16, 700);
    ctx.fillStyle = '#f4f4f5';
    ctx.fillText('WypForge', lx, cy);
  }
  ctx.textAlign = 'right';
  ctx.font = f(15, 500);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(SITE_URL, W - PAD, cy);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo generar la imagen'))), 'image/png'),
  );
}

/** Si en este dispositivo conviene abrir el menú de compartir del sistema (celular con Web Share de archivos). */
export function canShareImage(blob: Blob, fileName: string): boolean {
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  return touch && !!navigator.canShare?.({ files: [new File([blob], fileName, { type: 'image/png' })] });
}

/**
 * Abre el menú de compartir (WhatsApp, Discord, guardar...) o descarga el PNG.
 * navigator.share solo funciona dentro del toque del usuario: hay que llamarla sin esperas antes
 * (por eso en celular la imagen se genera en un primer toque y se comparte en el segundo).
 */
export async function shareOrDownload(blob: Blob, fileName: string, share = false): Promise<void> {
  if (share) {
    try {
      await navigator.share({ files: [new File([blob], fileName, { type: 'image/png' })] });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      // Si el navegador no lo deja, se descarga
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function craftImageFileName(family: CraftFamily, material?: CraftMaterial): string {
  const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `wypforge-tabla-${family.id}${material ? `-${slug(material.name)}` : ''}.png`;
}
