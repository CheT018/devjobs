import { useCallback, useEffect, useState } from 'react'

interface Settled<T> {
  requestId: string
  data: T | null
  error: unknown
}

type Loader<T> = (key: string, signal: AbortSignal) => Promise<T>

interface CacheEntry {
  data: unknown
  savedAt: number
}

// Las respuestas se guardan en memoria para que al volver a una página no se repita la petición.
// En producción la API es de solo lectura, así que lo guardado solo puede quedarse viejo si
// alguien cambia los datos a mano; por eso caduca a los pocos minutos.
const CACHE_MAX_AGE_MS = 5 * 60 * 1000
const CACHE_MAX_ENTRIES = 50

let caches = new WeakMap<Loader<unknown>, Map<string, CacheEntry>>()

function readCache<T>(load: Loader<T>, key: string): T | undefined {
  const entry = caches.get(load)?.get(key)
  if (entry && Date.now() - entry.savedAt < CACHE_MAX_AGE_MS) return entry.data as T
  return undefined
}

function writeCache<T>(load: Loader<T>, key: string, data: T) {
  let cache = caches.get(load)
  if (!cache) {
    cache = new Map()
    caches.set(load, cache)
  }

  // Se borra antes de guardar para que la entrada pase al final y la más antigua sea la primera
  cache.delete(key)
  cache.set(key, { data, savedAt: Date.now() })

  if (cache.size > CACHE_MAX_ENTRIES) {
    cache.delete(cache.keys().next().value!)
  }
}

export function clearAsyncCache() {
  caches = new WeakMap()
}

// `load` debe ser una función estable: si cambia en cada render, la petición se repite sin fin
export function useAsync<T>(key: string, load: Loader<T>) {
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const [attempt, setAttempt] = useState(0)
  const requestId = `${attempt}:${key}`

  // Con la respuesta ya guardada, se muestra en este mismo render sin pasar por el estado de carga
  if (settled?.requestId !== requestId) {
    const cached = readCache(load, key)
    if (cached !== undefined) {
      setSettled({ requestId, data: cached, error: null })
    }
  }

  useEffect(() => {
    if (readCache(load, key) !== undefined) return

    const controller = new AbortController()

    load(key, controller.signal)
      .then((data) => {
        writeCache(load, key, data)
        setSettled({ requestId, data, error: null })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setSettled({ requestId, data: null, error })
        }
      })

    return () => controller.abort()
  }, [key, load, requestId])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  const isCurrent = settled?.requestId === requestId

  return {
    // Mientras llega una respuesta nueva se conservan los datos de la anterior
    data: settled?.data ?? null,
    error: isCurrent ? settled.error : null,
    loading: !isCurrent,
    retry,
  }
}
