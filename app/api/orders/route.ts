import { randomBytes } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getProduct } from '@/lib/catalog'
import { customerEmailHtml, customerEmailSubject, customerEmailText, orderEmailHtml, orderEmailSubject, orderEmailText } from '@/lib/order-email'
import type { Order } from '@/lib/order-types'
import { LIMITS, getDeliveryFee, priceLine, summarise, type PricedLine } from '@/lib/pricing'
import { KENYAN_COUNTIES } from '@/lib/site'

export const runtime = 'nodejs'

const text = (min: number, max: number) => z.string().trim().min(min).max(max)

const OrderSchema = z.object({
  idempotencyKey: z.string().regex(/^[a-zA-Z0-9-]{16,64}$/),
  customer: z.object({
    fullName: text(2, 100),
    phone: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s-]/g, ''))
      .pipe(z.string().regex(/^(\+?254|0)[17]\d{8}$/, 'Enter a valid Kenyan phone number')),
    email: z.string().trim().toLowerCase().max(160).pipe(z.email()),
    county: z.enum(KENYAN_COUNTIES),
    town: text(2, 100),
    address: text(5, 400),
    instructions: z.string().trim().max(1000).default(''),
  }),
  items: z
    .array(
      z.object({
        id: z.string().max(80),
        slug: z.string().max(80),
        colour: z.string().max(30).optional(),
        gauge: z.number().int().optional(),
        length: z.number().min(LIMITS.minLength).max(LIMITS.maxLength).optional(),
        quantity: z.number().int().min(LIMITS.minQty).max(LIMITS.maxQty),
        note: z.string().max(500).optional(),
      }),
    )
    .min(1, 'Your cart is empty')
    .max(50),
})

// Best-effort, per-instance protection against bursts and double submits.
const recentByIp = new Map<string, number[]>()
const completedOrders = new Map<string, { order: Order; at: number }>()
const inFlight = new Set<string>()
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 6

function rateLimited(ip: string) {
  const now = Date.now()
  const hits = (recentByIp.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS)
  if (hits.length >= RATE_MAX) {
    recentByIp.set(ip, hits)
    return true
  }
  hits.push(now)
  recentByIp.set(ip, hits)
  return false
}

function makeId() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = randomBytes(6)
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

function nairobiDateStamp(d: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Nairobi',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${get('year')}${get('month')}${get('day')}`
}

function emailConfig() {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.ORDER_RECEIVER_EMAIL
  const from = process.env.EMAIL_FROM
  if (!apiKey || !to || !from) return null
  return { apiKey, to: to.split(',').map((s) => s.trim()).filter(Boolean), from }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = OrderSchema.safeParse(body)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.')
      if (!fieldErrors[key]) fieldErrors[key] = issue.message
    }
    return NextResponse.json({ error: 'Please check the highlighted details.', fieldErrors }, { status: 422 })
  }
  const { idempotencyKey, customer, items } = parsed.data

  const previous = completedOrders.get(idempotencyKey)
  if (previous) return NextResponse.json({ order: previous.order })
  if (inFlight.has(idempotencyKey)) {
    return NextResponse.json({ error: 'This order is already being submitted. Please wait.' }, { status: 409 })
  }

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many orders from this connection. Please wait a few minutes or call our sales team.' },
      { status: 429 },
    )
  }

  // Validate every line against the catalogue and price it on the server.
  const lines: PricedLine[] = []
  for (const [index, item] of items.entries()) {
    const product = getProduct(item.slug)
    if (!product) {
      return NextResponse.json({ error: `Item ${index + 1} is no longer available. Please update your cart.` }, { status: 422 })
    }
    if (product.colours.length > 0 && (!item.colour || !product.colours.includes(item.colour as never))) {
      return NextResponse.json({ error: `Please choose a valid colour for ${product.name}.` }, { status: 422 })
    }
    if (product.gauges.length > 0 && (!item.gauge || !product.gauges.includes(item.gauge as never))) {
      return NextResponse.json({ error: `Please choose a valid gauge for ${product.name}.` }, { status: 422 })
    }
    if (product.requiresLength && !item.length) {
      return NextResponse.json({ error: `Please enter the sheet length for ${product.name}.` }, { status: 422 })
    }
    const priced = priceLine({
      ...item,
      colour: product.colours.length ? item.colour : undefined,
      gauge: product.gauges.length ? item.gauge : undefined,
      length: product.requiresLength ? Math.round((item.length ?? 0) * 100) / 100 : undefined,
    })
    if (!priced) {
      return NextResponse.json({ error: 'One of the items could not be priced.' }, { status: 422 })
    }
    lines.push(priced)
  }

  const config = emailConfig()
  if (!config) {
    console.error('[orders] Email delivery is not configured (RESEND_API_KEY, ORDER_RECEIVER_EMAIL, EMAIL_FROM).')
    return NextResponse.json(
      {
        error:
          'Online ordering is not yet available because order email delivery has not been configured. Your order was not submitted — please call our sales team to place it.',
        code: 'EMAIL_NOT_CONFIGURED',
      },
      { status: 503 },
    )
  }

  const totals = summarise(lines, getDeliveryFee())
  const now = new Date()
  const id = makeId()
  const stamp = nairobiDateStamp(now)
  const order: Order = {
    reference: `MM-${stamp}-${id}`,
    invoiceNumber: `INV-${stamp}-${id}`,
    createdAt: now.toISOString(),
    customer,
    lines,
    ...totals,
    paymentStatus: 'Unpaid — awaiting confirmation',
  }

  inFlight.add(idempotencyKey)
  try {
    // Send email to company (internal order notification)
    const companyRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `order-${idempotencyKey}-company`,
      },
      body: JSON.stringify({
        from: config.from,
        to: config.to,
        reply_to: customer.email,
        subject: orderEmailSubject(order),
        html: orderEmailHtml(order),
        text: orderEmailText(order),
      }),
    })

    if (!companyRes.ok) {
      const contentType = companyRes.headers.get('content-type') || ''
      let detail = ''
      let errorData: any = null

      if (contentType.includes('application/json')) {
        errorData = await companyRes.json().catch(() => null)
        detail = JSON.stringify(errorData)
      } else {
        detail = await companyRes.text().catch(() => '')
      }

      console.error('[orders] Resend rejected the company order email', {
        status: companyRes.status,
        statusText: companyRes.statusText,
        error: errorData,
        detail: detail.slice(0, 500),
        recipient: config.to,
        sender: config.from,
      })

      if (companyRes.status === 422 && errorData?.message?.toLowerCase().includes('suppressed')) {
        console.error('[orders] Company email recipient is on suppression list:', config.to)
      }

      return NextResponse.json(
        { error: 'We could not deliver your order to our sales team. Your order was not submitted — please try again or call us.' },
        { status: 502 },
      )
    }

    const companyResponseData = await companyRes.json().catch(() => null)
    console.log('[orders] Company email accepted by Resend', {
      orderId: order.reference,
      resendId: companyResponseData?.id,
      recipient: config.to,
    })

    // Send confirmation email to customer (best effort - don't fail if this fails)
    try {
      const customerRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `order-${idempotencyKey}-customer`,
        },
        body: JSON.stringify({
          from: config.from,
          to: customer.email,
          subject: customerEmailSubject(order),
          html: customerEmailHtml(order),
          text: customerEmailText(order),
        }),
      })

      if (customerRes.ok) {
        const customerResponseData = await customerRes.json().catch(() => null)
        console.log('[orders] Customer confirmation email accepted by Resend', {
          orderId: order.reference,
          resendId: customerResponseData?.id,
          recipient: customer.email,
        })
      } else {
        const contentType = customerRes.headers.get('content-type') || ''
        let errorDetail = ''
        let errorData: any = null

        if (contentType.includes('application/json')) {
          errorData = await customerRes.json().catch(() => null)
          errorDetail = JSON.stringify(errorData)
        } else {
          errorDetail = await customerRes.text().catch(() => '')
        }

        console.error('[orders] Failed to send customer confirmation email (non-critical)', {
          status: customerRes.status,
          statusText: customerRes.statusText,
          error: errorData,
          detail: errorDetail.slice(0, 500),
          recipient: customer.email,
          sender: config.from,
        })

        if (customerRes.status === 422 && errorData?.message?.toLowerCase().includes('suppressed')) {
          console.error('[orders] Customer email recipient is on suppression list:', customer.email)
        }
      }
    } catch (customerError) {
      console.error('[orders] Customer email request failed (non-critical)', customerError)
    }
  } catch (error) {
    console.error('[orders] Email request failed', error)
    return NextResponse.json(
      { error: 'We could not reach our order service. Your order was not submitted — please try again or call us.' },
      { status: 502 },
    )
  } finally {
    inFlight.delete(idempotencyKey)
  }

  completedOrders.set(idempotencyKey, { order, at: Date.now() })
  for (const [key, value] of completedOrders) {
    if (Date.now() - value.at > 60 * 60 * 1000) completedOrders.delete(key)
  }

  return NextResponse.json({ order }, { status: 201 })
}
