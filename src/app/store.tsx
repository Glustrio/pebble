/**
 * App store: a thin React context that owns the singletons (DB, repo, scheduler)
 * and bootstraps the content bank on first run. Keeps probability logic in the
 * core; this only wires it to React.
 */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { PebbleDb } from '../data/db'
import { makeRepo, type Repo } from '../data/repo'
import { contentBank } from '../data/contentBank'
import { makeScheduler, type Scheduler } from '../core/scheduler/scheduler'
import { requestPersistentStorage } from '../data/portability/storage'

interface Store {
  repo: Repo
  scheduler: Scheduler
  desiredRetention: number
  setDesiredRetention: (r: number) => void
  ready: boolean
}

const StoreContext = createContext<Store | null>(null)

const BANK_VERSION = 2 // bump to force a content-bank reload

export function StoreProvider({ children }: { children: ReactNode }) {
  const dbRef = useRef<PebbleDb | null>(null)
  const repoRef = useRef<Repo | null>(null)
  const [ready, setReady] = useState(false)
  const [desiredRetention, setRetention] = useState(0.9)
  const [scheduler, setScheduler] = useState<Scheduler>(() => makeScheduler({ requestRetention: 0.9 }))

  useEffect(() => {
    let cancelled = false
    async function boot() {
      const db = new PebbleDb()
      const repo = makeRepo(db)
      dbRef.current = db
      repoRef.current = repo

      // Load content bank if version changed (idempotent replace).
      const loadedVersion = await repo.getPref<number>('bankVersion', 0)
      if (loadedVersion !== BANK_VERSION) {
        await repo.loadContentBank(contentBank)
        await repo.setPref('bankVersion', BANK_VERSION)
      }

      const savedRetention = await repo.getPref<number>('desiredRetention', 0.9)
      void requestPersistentStorage()

      if (cancelled) return
      setRetention(savedRetention ?? 0.9)
      setScheduler(makeScheduler({ requestRetention: savedRetention ?? 0.9 }))
      setReady(true)
    }
    void boot()
    return () => {
      cancelled = true
    }
  }, [])

  const setDesiredRetention = (r: number) => {
    setRetention(r)
    setScheduler(makeScheduler({ requestRetention: r }))
    void repoRef.current?.setPref('desiredRetention', r)
  }

  if (!ready || !repoRef.current) {
    return <div className="app-shell">Loading Pebble…</div>
  }

  return (
    <StoreContext.Provider
      value={{ repo: repoRef.current, scheduler, desiredRetention, setDesiredRetention, ready }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore(): Store {
  const s = useContext(StoreContext)
  if (!s) throw new Error('useStore must be used within StoreProvider')
  return s
}
