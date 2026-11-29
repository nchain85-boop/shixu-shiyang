/** Record photos: downscaled on the device and kept in IndexedDB (localStorage is too small for images). */
const DB = 'shixu-shiyang-photos', STORE = 'photos'

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((resolve, reject) => {
    const r = run(db.transaction(STORE, mode).objectStore(STORE))
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}
export const savePhoto = (id: string, dataUrl: string) => tx('readwrite', (s) => s.put(dataUrl, id)).catch(() => undefined)
export const loadPhoto = (id: string) => tx<string | undefined>('readonly', (s) => s.get(id)).catch(() => undefined)
export const deletePhoto = (id: string) => tx('readwrite', (s) => s.delete(id)).catch(() => undefined)

/** Read a picked image file and shrink it to at most `max` px on the long side (JPEG). The temporary object URL is released. */
export function shrinkImage(file: File, max = 1080): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')) }
    img.src = url
  })
}

/** React hook: the stored photo for a record, if any. */
import * as React from 'react'
export function useRecordPhoto(id: string | undefined, has: boolean | undefined) {
  const [src, setSrc] = React.useState<string | undefined>()
  React.useEffect(() => { let live = true; if (id && has) loadPhoto(id).then((v) => live && setSrc(v)); else setSrc(undefined); return () => { live = false } }, [id, has])
  return src
}
