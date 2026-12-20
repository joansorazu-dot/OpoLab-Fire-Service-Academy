import { openDB, type DBSchema } from 'idb'
import { dataSchema, emptyData, type AppData } from './model'

interface OpoDatabase extends DBSchema {
  state: { key: string; value: AppData }
}
const database = () => openDB<OpoDatabase>('opolab-local:'+new URL('.',location.href).pathname, 1, {
  upgrade(db) { db.createObjectStore('state') }
})
export async function loadData(): Promise<AppData> {
  const db = await database()
  const saved = await db.get('state', 'current')
  if (!saved) return emptyData()
  const parsed = dataSchema.safeParse(saved)
  if (!parsed.success) throw new Error('Los datos locales no se pudieron validar. Conservamos la copia anterior.')
  return parsed.data
}
export async function saveData(data: AppData) {
  const db = await database()
  const tx = db.transaction('state', 'readwrite')
  const previous = await tx.store.get('current')
  if (previous) await tx.store.put(previous, 'previous')
  await tx.store.put(data, 'current')
  await tx.done
}
export async function previousData(): Promise<AppData | null> {
  const db = await database()
  const value = await db.get('state', 'previous')
  return value ? dataSchema.parse(value) : null
}
export function download(name: string, content: BlobPart, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function fileDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(new Error('No se pudo leer el archivo.'))
    r.readAsDataURL(file)
  })
}
