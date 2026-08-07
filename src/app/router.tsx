/**
 * Minimal hash router — zero dependencies. Maps location.hash to a route key and
 * re-renders on change. Enough for a local-first SPA; avoids pulling in a router
 * library for a handful of screens.
 */
import { useEffect, useState } from 'react'

export type RouteKey =
  | 'home'
  | 'learn'
  | 'practice'
  | 'review'
  | 'simulate'
  | 'dashboard'
  | 'resources'
  | 'editor'

const VALID: RouteKey[] = [
  'home',
  'learn',
  'practice',
  'review',
  'simulate',
  'dashboard',
  'resources',
  'editor',
]

export function parseHash(hash: string): { key: RouteKey; param?: string } {
  const clean = hash.replace(/^#\/?/, '')
  const [key, param] = clean.split('/')
  const k = (VALID as string[]).includes(key ?? '') ? (key as RouteKey) : 'home'
  return { key: k, param: param || undefined }
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}

export function navigate(key: RouteKey, param?: string) {
  window.location.hash = param ? `#/${key}/${param}` : `#/${key}`
}
