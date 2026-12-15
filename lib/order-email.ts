import 'server-only'
import { UNIT_LABEL } from './catalog'
import type { Order } from './order-types'
import { PROVISIONAL_NOTICE } from './order-types'
import { formatKES, site } from './site'

function esc(value: string | number | null | undefined) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function formatOrderDate(iso: string) {
  return new Date(iso).toLocaleString('en-KE', {
    timeZone: 'Africa/Nairobi',
    dateStyle: 'long',
    timeStyle: 'short',
  })
}

export function orderEmailSubject(order: Order) {
  return `New order ${order.reference} — ${order.customer.fullName} — ${formatKES(order.grandTotal)}`
}

export function orderEmailHtml(order: Order) {
  const c = order.customer
  const rows = order.lines
    .map(
      (l) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;">
          <strong>${esc(l.name)}</strong>
          ${l.note ? `<div style="color:#59616a;font-size:12px;margin-top:2px;">Note: ${esc(l.note)}</div>` : ''}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;">${esc(l.colour ?? '—')}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;">${esc(l.gauge ?? '—')}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;">${l.length ? `${esc(l.length)} m` : '—'}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;">${esc(l.quantity)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;">${
          l.unitPrice !== null ? `${formatKES(l.unitPrice)}<div style="color:#59616a;font-size:11px;">${UNIT_LABEL[l.unit]}</div>` : 'Quote'
        }</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;"><strong>${
          l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'
        }</strong></td>
      </tr>`,
    )
    .join('')

  const detail = (label: string, value: string) =>
    `<tr><td style="padding:4px 0;color:#59616a;width:140px;">${esc(label)}</td><td style="padding:4px 0;">${esc(value)}</td></tr>`

  return `<!doctype html>
<html><body style="margin:0;background:#f2f3f1;font-family:Arial,Helvetica,sans-serif;color:#15191e;">
  <div style="max-width:720px;margin:0 auto;padding:24px;">
    <div style="background:#15191e;color:#f2f3f1;padding:20px 24px;border-radius:6px 6px 0 0;">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#c9ced2;">New website order</div>
      <div style="font-size:22px;font-weight:bold;margin-top:4px;">${esc(site.name)} · ${esc(order.reference)}</div>
      <div style="font-size:13px;color:#c9ced2;margin-top:4px;">Submitted ${esc(formatOrderDate(order.createdAt))} (EAT) · Invoice ${esc(order.invoiceNumber)}</div>
    </div>
    <div style="background:#ffffff;padding:24px;border:1px solid #d8dcdf;border-top:0;">
      <h2 style="font-size:15px;margin:0 0 8px;">Customer</h2>
      <table style="font-size:14px;border-collapse:collapse;">
        ${detail('Name', c.fullName)}
        ${detail('Phone', c.phone)}
        ${detail('Email', c.email)}
        ${detail('County', c.county)}
        ${detail('Town / location', c.town)}
        ${detail('Site address', c.address)}
        ${c.instructions ? detail('Instructions', c.instructions) : ''}
      </table>

      <h2 style="font-size:15px;margin:24px 0 8px;">Items</h2>
      <table style="width:100%;font-size:13px;border-collapse:collapse;">
        <thead>
          <tr style="background:#f2f3f1;text-align:left;">
            <th style="padding:8px;">Product</th><th style="padding:8px;">Colour</th><th style="padding:8px;">Gauge</th>
            <th style="padding:8px;">Length</th><th style="padding:8px;text-align:right;">Qty</th>
            <th style="padding:8px;text-align:right;">Unit price</th><th style="padding:8px;text-align:right;">Line total</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <table style="width:100%;font-size:14px;margin-top:16px;border-collapse:collapse;">
        <tr><td style="padding:4px 0;text-align:right;color:#59616a;">Subtotal</td><td style="padding:4px 0;text-align:right;width:160px;">${formatKES(order.subtotal)}</td></tr>
        <tr><td style="padding:4px 0;text-align:right;color:#59616a;">Delivery</td><td style="padding:4px 0;text-align:right;">${
          order.deliveryFee !== null ? formatKES(order.deliveryFee) : 'Subject to confirmation'
        }</td></tr>
        <tr><td style="padding:8px 0;text-align:right;font-weight:bold;">Grand total</td><td style="padding:8px 0;text-align:right;font-weight:bold;font-size:18px;color:#a3271c;">${formatKES(order.grandTotal)}</td></tr>
      </table>
      ${
        order.hasQuoteItems
          ? `<p style="font-size:13px;background:#f2f3f1;padding:10px 12px;border-radius:4px;">This order includes items marked "Quote" that need pricing before confirmation. They are not included in the total.</p>`
          : ''
      }
      <p style="font-size:11px;color:#59616a;margin-top:20px;">${esc(PROVISIONAL_NOTICE)}</p>
    </div>
  </div>
</body></html>`
}

export function orderEmailText(order: Order) {
  const c = order.customer
  const lines = order.lines
    .map(
      (l) =>
        `- ${l.name} | Colour: ${l.colour ?? '-'} | Gauge: ${l.gauge ?? '-'} | Length: ${l.length ? `${l.length} m` : '-'} | Qty: ${l.quantity} | Unit: ${
          l.unitPrice !== null ? `${formatKES(l.unitPrice)} ${UNIT_LABEL[l.unit]}` : 'Quote'
        } | Total: ${l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'}${l.note ? ` | Note: ${l.note}` : ''}`,
    )
    .join('\n')
  return `New order ${order.reference} (Invoice ${order.invoiceNumber})
Submitted: ${formatOrderDate(order.createdAt)} EAT

Customer: ${c.fullName}
Phone: ${c.phone}
Email: ${c.email}
Location: ${c.town}, ${c.county}
Site address: ${c.address}
${c.instructions ? `Instructions: ${c.instructions}\n` : ''}
Items:
${lines}

Subtotal: ${formatKES(order.subtotal)}
Delivery: ${order.deliveryFee !== null ? formatKES(order.deliveryFee) : 'Subject to confirmation'}
Grand total: ${formatKES(order.grandTotal)}`
}
