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
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;">
          <div style="font-weight:bold;font-size:13px;margin-bottom:4px;">${esc(l.name)}</div>
          ${l.note ? `<div style="color:#59616a;font-size:12px;margin-top:2px;">Note: ${esc(l.note)}</div>` : ''}
        </td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;font-size:13px;">${esc(l.colour ?? '—')}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;font-size:13px;">${esc(l.gauge ?? '—')}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;font-size:13px;">${l.length ? `${esc(l.length)} m` : '—'}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;text-align:right;font-size:13px;">${esc(l.quantity)}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;text-align:right;font-size:13px;">${
          l.unitPrice !== null ? `${formatKES(l.unitPrice)}<div style="color:#59616a;font-size:11px;margin-top:2px;">${UNIT_LABEL[l.unit]}</div>` : 'Quote'
        }</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;text-align:right;font-weight:bold;font-size:13px;">${
          l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'
        }</td>
      </tr>`,
    )
    .join('')

  // Split rows into two columns
  const half = Math.ceil(rows.length / 2)
  const leftRows = rows.slice(0, half)
  const rightRows = rows.slice(half)

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>
  ::-webkit-scrollbar { width: 12px; height: 12px; }
  ::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 6px; }
  ::-webkit-scrollbar-thumb { background: #888; border-radius: 6px; border: 3px solid #f1f1f1; }
  ::-webkit-scrollbar-thumb:hover { background: #555; }
  @media screen and (max-width: 768px) {
    ::-webkit-scrollbar { width: 8px; height: 8px; }
  }
</style>
</head>
<body style="margin:0;padding:20px;background:#f2f3f1;font-family:Arial,Helvetica,sans-serif;color:#15191e;-webkit-overflow-scrolling:touch;">
  <div style="max-width:900px;margin:0 auto;background:#ffffff;border:1px solid #d8dcdf;border-radius:8px;overflow:hidden;">
    <div style="background:#15191e;color:#f2f3f1;padding:24px;">
      <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#c9ced2;margin-bottom:8px;">Order Confirmation</div>
      <div style="font-size:24px;font-weight:bold;">Thank you for your order!</div>
      <div style="font-size:13px;color:#c9ced2;margin-top:6px;">Order ${esc(order.reference)} · Submitted ${esc(formatOrderDate(order.createdAt))} (EAT)</div>
    </div>
    <div style="padding:24px;">
      <p style="font-size:14px;margin:0 0 16px;">Dear ${esc(c.fullName)},</p>
      <p style="font-size:14px;margin:0 0 16px;">Thank you for your order with ${esc(site.name)}. We have received your order and our sales team will contact you to confirm details and provide final pricing.</p>

      <div style="background:#a3271c;color:#ffffff;padding:16px 20px;border-radius:6px;margin:20px 0;">
        <p style="font-size:15px;margin:0;font-weight:bold;">Important: Our support team will call you shortly to discuss payment methods and confirm your order details.</p>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px;">
        <div>
          <h2 style="font-size:16px;margin:0 0 12px;color:#15191e;border-bottom:2px solid #e3e6e8;padding-bottom:8px;">Delivery Information</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:6px 0;color:#59616a;width:130px;vertical-align:top;font-size:13px;">Delivery to</td><td style="padding:6px 0;vertical-align:top;font-size:13px;word-wrap:break-word;">${esc(c.address)}, ${esc(c.town)}, ${esc(c.county)}</td></tr>
            ${c.instructions ? `<tr><td style="padding:6px 0;color:#59616a;vertical-align:top;font-size:13px;">Instructions</td><td style="padding:6px 0;vertical-align:top;font-size:13px;word-wrap:break-word;">${esc(c.instructions)}</td></tr>` : ''}
          </table>
        </div>
        <div>
          <h2 style="font-size:16px;margin:0 0 12px;color:#15191e;border-bottom:2px solid #e3e6e8;padding-bottom:8px;">Order Summary</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:8px 0;text-align:right;color:#59616a;font-size:14px;">Subtotal</td><td style="padding:8px 0;text-align:right;font-size:14px;font-weight:bold;">${formatKES(order.subtotal)}</td></tr>
            <tr><td style="padding:8px 0;text-align:right;color:#59616a;font-size:14px;">Delivery</td><td style="padding:8px 0;text-align:right;font-size:14px;font-weight:bold;">${
          order.deliveryFee !== null ? formatKES(order.deliveryFee) : 'Subject to confirmation'
        }</td></tr>
            <tr><td style="padding:12px 0;text-align:right;font-weight:bold;font-size:16px;color:#15191e;">Grand total</td><td style="padding:12px 0;text-align:right;font-weight:bold;font-size:20px;color:#a3271c;">${formatKES(order.grandTotal)}</td></tr>
          </table>
          ${
            order.hasQuoteItems
              ? `<div style="background:#fff3cd;color:#856404;padding:12px 16px;border-radius:4px;margin-top:16px;font-size:13px;border-left:4px solid #ffc107;">This order includes items marked "Quote" that need pricing before confirmation. They are not included in the total.</div>`
              : ''
          }
        </div>
      </div>

      <h2 style="font-size:16px;margin:0 0 12px;color:#15191e;border-bottom:2px solid #e3e6e8;padding-bottom:8px;">Order Items</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px;">
        <div>
          <table style="width:100%;font-size:13px;border-collapse:collapse;">
            <thead>
              <tr style="background:#f2f3f1;">
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;">Product</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:50px;">Colour</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:40px;">Gauge</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:50px;">Length</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:40px;">Qty</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:70px;">Unit price</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:70px;">Line total</th>
              </tr>
            </thead>
            <tbody>${leftRows}</tbody>
          </table>
        </div>
        <div>
          <table style="width:100%;font-size:13px;border-collapse:collapse;">
            <thead>
              <tr style="background:#f2f3f1;">
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;">Product</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:50px;">Colour</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:40px;">Gauge</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:50px;">Length</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:40px;">Qty</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:70px;">Unit price</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:70px;">Line total</th>
              </tr>
            </thead>
            <tbody>${rightRows}</tbody>
          </table>
        </div>
      </div>

      <h2 style="font-size:16px;margin:0 0 12px;color:#15191e;border-bottom:2px solid #e3e6e8;padding-bottom:8px;">Contact Us</h2>
      <p style="font-size:14px;margin:0 0 8px;">Email: <a href="mailto:${esc(site.email)}" style="color:#a3271c;text-decoration:none;">${esc(site.email)}</a></p>
      <p style="font-size:14px;margin:0 0 8px;">Phone: <a href="tel:${esc(site.phones[0].tel)}" style="color:#a3271c;text-decoration:none;">${esc(site.phones[0].display)}</a></p>

      <div style="background:#f8f9fa;padding:12px 16px;border-radius:4px;font-size:12px;color:#59616a;border-left:4px solid #6c757d;margin-top:20px;">${esc(PROVISIONAL_NOTICE)}</div>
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
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;">
          <div style="font-weight:bold;font-size:13px;margin-bottom:4px;">${esc(l.name)}</div>
          ${l.note ? `<div style="color:#59616a;font-size:12px;margin-top:2px;">Note: ${esc(l.note)}</div>` : ''}
        </td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;font-size:13px;">${esc(l.colour ?? '—')}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;font-size:13px;">${esc(l.gauge ?? '—')}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;font-size:13px;">${l.length ? `${esc(l.length)} m` : '—'}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;text-align:right;font-size:13px;">${esc(l.quantity)}</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;text-align:right;font-size:13px;">${
          l.unitPrice !== null ? `${formatKES(l.unitPrice)}<div style="color:#59616a;font-size:11px;margin-top:2px;">${UNIT_LABEL[l.unit]}</div>` : 'Quote'
        }</td>
        <td style="padding:12px 10px;border-bottom:1px solid #e3e6e8;vertical-align:top;text-align:right;font-weight:bold;font-size:13px;">${
          l.lineTotal !== null ? formatKES(l.lineTotal) : 'Quote'
        }</td>
      </tr>`,
    )
    .join('')

  // Split rows into two columns
  const half = Math.ceil(rows.length / 2)
  const leftRows = rows.slice(0, half)
  const rightRows = rows.slice(half)

  const detail = (label: string, value: string) =>
    `<tr><td style="padding:6px 0;color:#59616a;width:130px;vertical-align:top;font-size:13px;">${esc(label)}</td><td style="padding:6px 0;vertical-align:top;font-size:13px;word-wrap:break-word;">${esc(value)}</td></tr>`

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>
  ::-webkit-scrollbar { width: 12px; height: 12px; }
  ::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 6px; }
  ::-webkit-scrollbar-thumb { background: #888; border-radius: 6px; border: 3px solid #f1f1f1; }
  ::-webkit-scrollbar-thumb:hover { background: #555; }
  @media screen and (max-width: 768px) {
    ::-webkit-scrollbar { width: 8px; height: 8px; }
  }
</style>
</head>
<body style="margin:0;padding:20px;background:#f2f3f1;font-family:Arial,Helvetica,sans-serif;color:#15191e;-webkit-overflow-scrolling:touch;">
  <div style="max-width:900px;margin:0 auto;background:#ffffff;border:1px solid #d8dcdf;border-radius:8px;overflow:hidden;">
    <div style="background:#15191e;color:#f2f3f1;padding:24px;">
      <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#c9ced2;margin-bottom:8px;">New website order</div>
      <div style="font-size:24px;font-weight:bold;">${esc(site.name)} · ${esc(order.reference)}</div>
      <div style="font-size:13px;color:#c9ced2;margin-top:6px;">Submitted ${esc(formatOrderDate(order.createdAt))} (EAT) · Invoice ${esc(order.invoiceNumber)}</div>
    </div>
    <div style="padding:24px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px;">
        <div>
          <h2 style="font-size:16px;margin:0 0 12px;color:#15191e;border-bottom:2px solid #e3e6e8;padding-bottom:8px;">Customer Information</h2>
          <table style="width:100%;border-collapse:collapse;">
            ${detail('Name', c.fullName)}
            ${detail('Phone', c.phone)}
            ${detail('Email', c.email)}
            ${detail('County', c.county)}
            ${detail('Town / location', c.town)}
            ${detail('Site address', c.address)}
            ${c.instructions ? detail('Instructions', c.instructions) : ''}
          </table>
        </div>
        <div>
          <h2 style="font-size:16px;margin:0 0 12px;color:#15191e;border-bottom:2px solid #e3e6e8;padding-bottom:8px;">Order Summary</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:8px 0;text-align:right;color:#59616a;font-size:14px;">Subtotal</td><td style="padding:8px 0;text-align:right;font-size:14px;font-weight:bold;">${formatKES(order.subtotal)}</td></tr>
            <tr><td style="padding:8px 0;text-align:right;color:#59616a;font-size:14px;">Delivery</td><td style="padding:8px 0;text-align:right;font-size:14px;font-weight:bold;">${
          order.deliveryFee !== null ? formatKES(order.deliveryFee) : 'Subject to confirmation'
        }</td></tr>
            <tr><td style="padding:12px 0;text-align:right;font-weight:bold;font-size:16px;color:#15191e;">Grand total</td><td style="padding:12px 0;text-align:right;font-weight:bold;font-size:20px;color:#a3271c;">${formatKES(order.grandTotal)}</td></tr>
          </table>
          ${
            order.hasQuoteItems
              ? `<div style="background:#fff3cd;color:#856404;padding:12px 16px;border-radius:4px;margin-top:16px;font-size:13px;border-left:4px solid #ffc107;">This order includes items marked "Quote" that need pricing before confirmation. They are not included in the total.</div>`
              : ''
          }
        </div>
      </div>

      <h2 style="font-size:16px;margin:0 0 12px;color:#15191e;border-bottom:2px solid #e3e6e8;padding-bottom:8px;">Order Items</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px;">
        <div>
          <table style="width:100%;font-size:13px;border-collapse:collapse;">
            <thead>
              <tr style="background:#f2f3f1;">
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;">Product</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:50px;">Colour</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:40px;">Gauge</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:50px;">Length</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:40px;">Qty</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:70px;">Unit price</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:70px;">Line total</th>
              </tr>
            </thead>
            <tbody>${leftRows}</tbody>
          </table>
        </div>
        <div>
          <table style="width:100%;font-size:13px;border-collapse:collapse;">
            <thead>
              <tr style="background:#f2f3f1;">
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;">Product</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:50px;">Colour</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:40px;">Gauge</th>
                <th style="padding:12px 10px;text-align:left;border-bottom:2px solid #d8dcdf;font-weight:bold;width:50px;">Length</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:40px;">Qty</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:70px;">Unit price</th>
                <th style="padding:12px 10px;text-align:right;border-bottom:2px solid #d8dcdf;font-weight:bold;width:70px;">Line total</th>
              </tr>
            </thead>
            <tbody>${rightRows}</tbody>
          </table>
        </div>
      </div>

      <div style="background:#f8f9fa;padding:12px 16px;border-radius:4px;font-size:12px;color:#59616a;border-left:4px solid #6c757d;">${esc(PROVISIONAL_NOTICE)}</div>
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
