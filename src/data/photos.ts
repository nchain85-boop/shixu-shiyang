/** Real photos (Wikimedia Commons, free licences). The manifest is written by scripts/photos.mjs;
 *  each entry records the source page, author and licence for the credits list in M07. */
import manifest from './photos.json'
import local from './photos-local.json'
import { RECIPES } from './recipes'
import { INGREDIENTS } from './ingredients'

/** `url` = hotlinked image (Unsplash requires hotlinking); `file` = bundled image in public/photos. */
export interface PhotoCredit { url?: string; file?: string; title: string; author: string; authorUrl?: string; source: string; license: string; licenseUrl: string; page: string }
/** Unsplash picks plus photos supplied by the app owner (bundled in public/photos). */
export const PHOTOS = { ...(manifest as Record<string, PhotoCredit>), ...(local as Record<string, PhotoCredit>) }
const src = (p: PhotoCredit) => p.url ?? import.meta.env.BASE_URL + 'photos/' + p.file

for (const r of RECIPES) { const p = PHOTOS['r:' + r.id]; if (p) r.art.photo = src(p); const t = PHOTOS['rt:' + r.id]; if (t) r.art.photoTall = src(t) }
for (const [id, i] of Object.entries(INGREDIENTS)) { const p = PHOTOS['i:' + id]; if (p) i.photo = src(p) }
export const photoFor = (key: string) => (PHOTOS[key] ? src(PHOTOS[key]) : undefined)
