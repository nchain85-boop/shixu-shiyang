/** Real photos (Wikimedia Commons, free licences). The manifest is written by scripts/photos.mjs;
 *  each entry records the source page, author and licence for the credits list in M07. */
import manifest from './photos.json'
import local from './photos-local.json'
import tints from './photo-tints.json'
import { RECIPES } from './recipes'
import { INGREDIENTS } from './ingredients'

/** `url` = hotlinked image (Unsplash requires hotlinking); `file` = bundled image in public/photos. */
export interface PhotoCredit { url?: string; file?: string; title: string; author: string; authorUrl?: string; source: string; license: string; licenseUrl: string; page: string }
/** Unsplash picks plus photos supplied by the app owner (bundled in public/photos). */
export const PHOTOS = { ...(manifest as Record<string, PhotoCredit>), ...(local as Record<string, PhotoCredit>) }
const src = (p: PhotoCredit) => p.url ?? import.meta.env.BASE_URL + 'photos/' + p.file

const TINT = tints as Record<string, string>
for (const r of RECIPES) { const p = PHOTOS['r:' + r.id]; if (p) { r.art.photo = src(p); r.art.tint = TINT['r:' + r.id] } const t = PHOTOS['rt:' + r.id]; if (t) r.art.photoTall = src(t) }
for (const [id, i] of Object.entries(INGREDIENTS)) { const p = PHOTOS['i:' + id]; if (p) { i.photo = src(p); i.tint = TINT['i:' + id] } }
export const photoFor = (key: string) => (PHOTOS[key] ? src(PHOTOS[key]) : undefined)

// Recipe allergen lists must include every allergen tag carried by their ingredients (the profile conflict check relies on them)
for (const r of RECIPES) { const all = new Set(r.allergens); for (const x of r.ings) for (const a of INGREDIENTS[x.id]?.allergens ?? []) all.add(a); r.allergens = [...all] }
