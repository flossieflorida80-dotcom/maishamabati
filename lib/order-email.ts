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

export function customerEmailSubject(order: Order) {
  return `Order Confirmation ${order.reference} — ${site.name}`
}

export function customerEmailHtml(order: Order) {
  const c = order.customer
  const rows = order.lines
    .map(
      (l) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;word-wrap:break-word;max-width:220px;min-width:150px;">
          <strong>${esc(l.name)}</strong>
          ${l.note ? `<div style="color:#59616a;font-size:12px;margin-top:2px;">Note: ${esc(l.note)}</div>` : ''}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;white-space:nowrap;">${esc(l.colour ?? '—')}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;white-space:nowrap;">${esc(l.gauge ?? '—')}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;white-space:nowrap;">${l.length ? `${esc(l.length)} m` : '—'}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;white-space:nowrap;">${esc(l.quantity)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;white-space:nowrap;">${
          l.unitPrice !== null ? `${formatKES(l.unitPrice)}<div style="color:#59616a;font-size:11px;">${UNIT_LABEL[l.unit]}</div>` : 'Quote'
        }</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;white-space:nowrap;"><strong>${
          l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'
        }</strong></td>
      </tr>`,
    )
    .join('')

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f2f3f1;font-family:Arial,Helvetica,sans-serif;color:#15191e;">
  <div style="max-width:720px;margin:0 auto;padding:24px;">
    <div style="background:#15191e;color:#f2f3f1;padding:20px 24px;border-radius:6px 6px 0 0;">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#c9ced2;">Order Confirmation</div>
      <div style="font-size:22px;font-weight:bold;margin-top:4px;">Thank you for your order!</div>
      <div style="font-size:13px;color:#c9ced2;margin-top:4px;">Order ${esc(order.reference)} · Submitted ${esc(formatOrderDate(order.createdAt))} (EAT)</div>
    </div>
    <div style="background:#ffffff;padding:24px;border:1px solid #d8dcdf;border-top:0;">
      <p style="font-size:14px;margin:0 0 16px;">Dear ${esc(c.fullName)},</p>
      <p style="font-size:14px;margin:0 0 16px;">Thank you for your order with ${esc(site.name)}. We have received your order and our sales team will contact you to confirm details and provide final pricing.</p>

      <div style="background:#a3271c;color:#ffffff;padding:12px 16px;border-radius:4px;margin:16px 0;">
        <p style="font-size:14px;margin:0;font-weight:bold;">Important: Our support team will call you shortly to discuss payment methods and confirm your order details.</p>
      </div>

      <h2 style="font-size:15px;margin:24px 0 8px;">Order Details</h2>
      <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;">
        <table style="width:100%;font-size:13px;border-collapse:collapse;min-width:700px;table-layout:fixed;">
          <thead>
            <tr style="background:#f2f3f1;text-align:left;">
              <th style="padding:8px;width:220px;">Product</th>
              <th style="padding:8px;width:60px;">Colour</th>
              <th style="padding:8px;width:50px;">Gauge</th>
              <th style="padding:8px;width:60px;">Length</th>
              <th style="padding:8px;width:50px;text-align:right;">Qty</th>
              <th style="padding:8px;width:90px;text-align:right;">Unit price</th>
              <th style="padding:8px;width:90px;text-align:right;">Line total</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>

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

      <h2 style="font-size:15px;margin:24px 0 8px;">Delivery Information</h2>
      <table style="font-size:14px;border-collapse:collapse;width:100%;">
        <tr><td style="padding:4px 0;color:#59616a;width:140px;vertical-align:top;white-space:nowrap;">Delivery to</td><td style="padding:4px 0;vertical-align:top;word-wrap:break-word;">${esc(c.address)}, ${esc(c.town)}, ${esc(c.county)}</td></tr>
        ${c.instructions ? `<tr><td style="padding:4px 0;color:#59616a;vertical-align:top;white-space:nowrap;">Instructions</td><td style="padding:4px 0;vertical-align:top;word-wrap:break-word;">${esc(c.instructions)}</td></tr>` : ''}
      </table>

      <p style="font-size:14px;margin:24px 0 8px;">If you have any questions, please contact us:</p>
      <p style="font-size:14px;margin:0 0 8px;">Email: <a href="mailto:${esc(site.email)}" style="color:#a3271c;">${esc(site.email)}</a></p>
      <p style="font-size:14px;margin:0 0 8px;">Phone: <a href="tel:${esc(site.phones[0].tel)}" style="color:#a3271c;">${esc(site.phones[0].display)}</a></p>

      <p style="font-size:11px;color:#59616a;margin-top:20px;">${esc(PROVISIONAL_NOTICE)}</p>
    </div>
  </div>
</body></html>`
}

export function customerEmailText(order: Order) {
  const c = order.customer
  const lines = order.lines
    .map(
      (l) =>
        `- ${l.name} | Colour: ${l.colour ?? '-'} | Gauge: ${l.gauge ?? '-'} | Length: ${l.length ? `${l.length} m` : '-'} | Qty: ${l.quantity} | Unit: ${
          l.unitPrice !== null ? `${formatKES(l.unitPrice)} ${UNIT_LABEL[l.unit]}` : 'Quote'
        } | Total: ${l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'}${l.note ? ` | Note: ${l.note}` : ''}`,
    )
    .join('\n')
  return `Order Confirmation ${order.reference}
Submitted: ${formatOrderDate(order.createdAt)} EAT

Dear ${c.fullName},

Thank you for your order with ${site.name}. We have received your order and our sales team will contact you to confirm details and provide final pricing.

IMPORTANT: Our support team will call you shortly to discuss payment methods and confirm your order details.

Order Reference: ${order.reference}
Invoice Number: ${order.invoiceNumber}

Items:
${lines}

Subtotal: ${formatKES(order.subtotal)}
Delivery: ${order.deliveryFee !== null ? formatKES(order.deliveryFee) : 'Subject to confirmation'}
Grand total: ${formatKES(order.grandTotal)}

Delivery to: ${c.address}, ${c.town}, ${c.county}
${c.instructions ? `Instructions: ${c.instructions}\n` : ''}

If you have any questions, please contact us:
Email: ${site.email}
Phone: ${site.phones[0].display}

${PROVISIONAL_NOTICE}`
}

export function orderEmailHtml(order: Order) {
  const c = order.customer
  const rows = order.lines
    .map(
      (l) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;word-wrap:break-word;max-width:220px;min-width:150px;">
          <strong>${esc(l.name)}</strong>
          ${l.note ? `<div style="color:#59616a;font-size:12px;margin-top:2px;">Note: ${esc(l.note)}</div>` : ''}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;white-space:nowrap;">${esc(l.colour ?? '—')}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;white-space:nowrap;">${esc(l.gauge ?? '—')}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;white-space:nowrap;">${l.length ? `${esc(l.length)} m` : '—'}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;white-space:nowrap;">${esc(l.quantity)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;white-space:nowrap;">${
          l.unitPrice !== null ? `${formatKES(l.unitPrice)}<div style="color:#59616a;font-size:11px;">${UNIT_LABEL[l.unit]}</div>` : 'Quote'
        }</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e3e6e8;text-align:right;white-space:nowrap;"><strong>${
          l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'
        }</strong></td>
      </tr>`,
    )
    .join('')

  const detail = (label: string, value: string) =>
    `<tr><td style="padding:4px 0;color:#59616a;width:140px;vertical-align:top;white-space:nowrap;">${esc(label)}</td><td style="padding:4px 0;vertical-align:top;word-wrap:break-word;">${esc(value)}</td></tr>`

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f2f3f1;font-family:Arial,Helvetica,sans-serif;color:#15191e;">
  <div style="max-width:720px;margin:0 auto;padding:24px;">
    <div style="background:#15191e;color:#f2f3f1;padding:20px 24px;border-radius:6px 6px 0 0;">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#c9ced2;">New website order</div>
      <div style="font-size:22px;font-weight:bold;margin-top:4px;">${esc(site.name)} · ${esc(order.reference)}</div>
      <div style="font-size:13px;color:#c9ced2;margin-top:4px;">Submitted ${esc(formatOrderDate(order.createdAt))} (EAT) · Invoice ${esc(order.invoiceNumber)}</div>
    </div>
    <div style="background:#ffffff;padding:24px;border:1px solid #d8dcdf;border-top:0;">
      <h2 style="font-size:15px;margin:0 0 8px;">Customer</h2>
      <table style="font-size:14px;border-collapse:collapse;width:100%;">
        ${detail('Name', c.fullName)}
        ${detail('Phone', c.phone)}
        ${detail('Email', c.email)}
        ${detail('County', c.county)}
        ${detail('Town / location', c.town)}
        ${detail('Site address', c.address)}
        ${c.instructions ? detail('Instructions', c.instructions) : ''}
      </table>

      <h2 style="font-size:15px;margin:24px 0 8px;">Items</h2>
      <div style="overflow-x:auto;-webkit-overflow-scrolling:touch;">
        <table style="width:100%;font-size:13px;border-collapse:collapse;min-width:700px;table-layout:fixed;">
          <thead>
            <tr style="background:#f2f3f1;text-align:left;">
              <th style="padding:8px;width:220px;">Product</th>
              <th style="padding:8px;width:60px;">Colour</th>
              <th style="padding:8px;width:50px;">Gauge</th>
              <th style="padding:8px;width:60px;">Length</th>
              <th style="padding:8px;width:50px;text-align:right;">Qty</th>
              <th style="padding:8px;width:90px;text-align:right;">Unit price</th>
              <th style="padding:8px;width:90px;text-align:right;">Line total</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>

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
