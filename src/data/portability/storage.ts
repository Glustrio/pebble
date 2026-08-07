/**
 * Storage durability + backup helpers.
 *
 * IndexedDB's default "best-effort" storage can be evicted under pressure, so we
 * request persistent storage on first use and expose a browser download/upload
 * for the JSON backup. These touch browser APIs, so they live in data/ (not the
 * pure core) and are exercised via the UI rather than unit tests.
 */

/** Ask the browser to make storage durable (exempt from auto-eviction). */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    try {
      return await navigator.storage.persist()
    } catch {
      return false
    }
  }
  return false
}

/** Report bytes used / available, if the browser supports it. */
export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate()
    return { usage, quota }
  }
  return null
}

/** Trigger a browser download of a JSON backup blob. */
export function downloadJson(filename: string, json: string): void {
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/** Read a user-selected JSON file to a string. */
export function readJsonFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}
