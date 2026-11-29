/** Renders the share poster to a PNG on the device (no upload). */
function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    if (!src.startsWith('data:')) { img.crossOrigin = 'anonymous'; src += (src.includes('?') ? '&' : '?') + 'poster=1' } // fresh CORS fetch
    img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src
  })
}
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const out: string[] = []; let line = ''
  const tokens = /\s/.test(text) ? text.split(/(\s+)/) : [...text]
  for (const t of tokens) {
    const next = line + t
    if (ctx.measureText(next).width > maxW && line.trim()) { out.push(line.trim()); line = t.trimStart(); if (out.length === maxLines) break } else line = next
  }
  if (out.length < maxLines && line.trim()) out.push(line.trim())
  if (out.length === maxLines && tokens.join('').length > out.join('').length + 1) out[maxLines - 1] = out[maxLines - 1].replace(/.{1,2}$/, '…')
  return out
}
const cssColor = (v: string, fallback: string) => { const c = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); return c ? `rgb(${c.split(/\s+/).join(',')})` : fallback }

export async function renderPoster(o: { image?: string; label: string; name: string; note?: string; brand: string }): Promise<Blob> {
  const W = 720, H = 1040, IMG = 620
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = cssColor('--c-night', '#0c1730'); ctx.fillRect(0, 0, W, H)
  const img = o.image ? await loadImage(o.image) : null
  if (img) {
    const k = Math.max(W / img.naturalWidth, IMG / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k
    ctx.drawImage(img, (W - w) / 2, (IMG - h) / 2, w, h)
  }
  const sans = '"Noto Sans SC", "PingFang SC", system-ui, sans-serif', serif = '"Noto Serif SC", "Songti SC", Georgia, serif'
  let y = IMG + 64
  ctx.fillStyle = '#FFC72C'; ctx.font = `700 28px ${sans}`; ctx.fillText(o.label, 48, y)
  ctx.fillStyle = '#fff'; ctx.font = `900 56px ${serif}`
  for (const l of wrap(ctx, o.name, W - 96, 2)) { y += 70; ctx.fillText(l, 48, y) }
  if (o.note) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `400 28px ${sans}`; y += 18; for (const l of wrap(ctx, `“${o.note}”`, W - 96, 3)) { y += 42; ctx.fillText(l, 48, y) } }
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = `500 24px ${sans}`; ctx.fillText(o.brand, 48, H - 48)
  const toBlob = () => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/png'))
  try { return await toBlob() } catch {
    // A photo without CORS taints the canvas: redraw without it.
    return renderPoster({ ...o, image: undefined })
  }
}

/** Save (download) a blob; on phones that support it, open the share sheet with the file instead. */
export async function saveBlob(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type })
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean }
  if (nav.canShare?.({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) { await nav.share({ files: [file] }).catch(() => {}); return }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
