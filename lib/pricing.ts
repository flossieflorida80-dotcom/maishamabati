import { getProduct, type Gauge, type Product } from './catalog'

export const LIMITS = {
  minLength: 0.5,
  maxLength: 15,
  minQty: 1,
  maxQty: 2000,
}

export interface CartLine {
  id: string
  slug: string
  colour?: string
  gauge?: number
  length?: number
  quantity: number
  note?: string
}

export interface PricedLine {
  id: string
  slug: string
  name: string
  unit: Product['unit']
  colour: string | null
  gauge: number | null
  length: number | null
  quantity: number
  note: string | null
  unitPrice: number | null
  lineTotal: number | null
}

export function unitPriceFor(product: Product, gauge?: number): number | null {
  if (!product.prices || gauge === undefined) return null
  return product.prices[gauge as Gauge] ?? null
}

/**
 * Per-meter sheets: price × length × quantity.
 * Per-piece / pack / length accessories: price × quantity (length never applied).
 */
export function computeLineTotal(product: Product, gauge: number | undefined, length: number | undefined, quantity: number) {
  const price = unitPriceFor(product, gauge)
  if (price === null) return null
  if (product.unit === 'meter') {
    if (!length || length <= 0) return null
    return Math.round(price * length * quantity)
  }
  return Math.round(price * quantity)
}

export function priceLine(line: CartLine): PricedLine | null {
  const product = getProduct(line.slug)
  if (!product) return null
  const unitPrice = unitPriceFor(product, line.gauge)
  return {
    id: line.id,
    slug: product.slug,
    name: product.name,
    unit: product.unit,
    colour: line.colour ?? null,
    gauge: line.gauge ?? null,
    length: product.unit === 'meter' ? (line.length ?? null) : null,
    quantity: line.quantity,
    note: line.note?.trim() || null,
    unitPrice,
    lineTotal: computeLineTotal(product, line.gauge, line.length, line.quantity),
  }
}

export function summarise(lines: PricedLine[], deliveryFee: number | null) {
  const subtotal = lines.reduce((sum, l) => sum + (l.lineTotal ?? 0), 0)
  const hasQuoteItems = lines.some((l) => l.lineTotal === null)
  const delivery = deliveryFee !== null && deliveryFee >= 0 ? deliveryFee : null
  return {
    subtotal,
    deliveryFee: delivery,
    grandTotal: subtotal + (delivery ?? 0),
    hasQuoteItems,
  }
}

export function getDeliveryFee(): number | null {
  const raw = process.env.DELIVERY_FEE_KES
  if (raw === undefined || raw.trim() === '') return null
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null
}
