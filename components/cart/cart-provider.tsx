'use client'

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react'
import { LIMITS, priceLine, type CartLine, type PricedLine } from '@/lib/pricing'

const STORAGE_KEY = 'mm-cart-v1'
const EMPTY: CartLine[] = []

let cache: CartLine[] | null = null
const listeners = new Set<() => void>()

function read(): CartLine[] {
  if (cache) return cache
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : []
    cache = Array.isArray(parsed) ? parsed : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: CartLine[]) {
  cache = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function sameConfig(a: CartLine, b: Omit<CartLine, 'id'>) {
  return a.slug === b.slug && a.colour === b.colour && a.gauge === b.gauge && a.length === b.length && !a.note && !b.note
}

const clampQty = (q: number) => Math.min(LIMITS.maxQty, Math.max(LIMITS.minQty, Math.round(q) || 1))

interface CartContextValue {
  lines: CartLine[]
  priced: PricedLine[]
  count: number
  ready: boolean
  add: (line: Omit<CartLine, 'id'>) => void
  setQuantity: (id: string, quantity: number) => void
  remove: (id: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY)
  const ready = useSyncExternalStore(subscribe, () => true, () => false)

  const add = useCallback((line: Omit<CartLine, 'id'>) => {
    const current = read()
    const existing = current.find((l) => sameConfig(l, line))
    if (existing) {
      write(current.map((l) => (l.id === existing.id ? { ...l, quantity: clampQty(l.quantity + line.quantity) } : l)))
    } else {
      write([...current, { ...line, quantity: clampQty(line.quantity), id: crypto.randomUUID() }])
    }
  }, [])

  const setQuantity = useCallback((id: string, quantity: number) => {
    write(read().map((l) => (l.id === id ? { ...l, quantity: clampQty(quantity) } : l)))
  }, [])

  const remove = useCallback((id: string) => write(read().filter((l) => l.id !== id)), [])
  const clear = useCallback(() => write([]), [])

  const value = useMemo(() => {
    const priced = lines.map(priceLine).filter((l): l is PricedLine => l !== null)
    return {
      lines,
      priced,
      count: lines.length,
      ready,
      add,
      setQuantity,
      remove,
      clear,
    }
  }, [lines, ready, add, setQuantity, remove, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
