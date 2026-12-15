import type { Order } from './order-types'

// Keeps the customer's own submitted orders on their device so the
// confirmation and invoice survive navigation and refreshes.
const KEY = 'mm-orders-v1'

function readAll(): Record<string, Order> {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

export function saveOrder(order: Order) {
  const all = readAll()
  all[order.reference] = order
  const entries = Object.entries(all)
    .sort((a, b) => b[1].createdAt.localeCompare(a[1].createdAt))
    .slice(0, 10)
  try {
    window.localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(entries)))
  } catch {}
}

export function loadOrder(reference: string): Order | null {
  return readAll()[reference] ?? null
}
