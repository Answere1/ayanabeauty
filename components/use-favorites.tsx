'use client'

import { useSyncExternalStore } from 'react'

const key = 'ayana:favorites:v1'
const changed = 'ayana:favorites-changed'
let temporary: string | null = null

function snapshot() {
  if (temporary !== null) return temporary
  try {
    return window.localStorage.getItem(key) ?? '[]'
  } catch {
    return '[]'
  }
}

function subscribe(update: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) update()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(changed, update)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(changed, update)
  }
}

function readIds(raw: string): string[] {
  try {
    const ids: unknown = JSON.parse(raw)
    if (Array.isArray(ids)) {
      return [...new Set(ids.filter((id): id is string => typeof id === 'string'))]
    }
  } catch {
    // Ignore damaged data until the next edit.
  }
  return []
}

function toggleFavorite(id: string) {
  const ids = readIds(snapshot())
  const next = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]
  const raw = JSON.stringify(next)
  try {
    window.localStorage.setItem(key, raw)
    temporary = null
  } catch {
    temporary = raw
  }
  window.dispatchEvent(new Event(changed))
}

export function useFavorites() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '[]')
  return { favorites: readIds(raw), toggleFavorite }
}
