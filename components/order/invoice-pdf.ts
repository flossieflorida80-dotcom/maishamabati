import { UNIT_LABEL } from '@/lib/catalog'
import { INVOICE_TERMS, PROVISIONAL_NOTICE, type Order } from '@/lib/order-types'
import { site } from '@/lib/site'

const INK: [number, number, number] = [21, 25, 30]
const RED: [number, number, number] = [163, 39, 28]
const MUTED: [number, number, number] = [86, 94, 102]

// jsPDF's core fonts don't render the thin space used by en-KE formatting.
const kes = (n: number) => `KES ${Math.round(n).toLocaleString('en-US')}`

export async function downloadInvoicePdf(order: Order) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const M = 14

  // Roof mark
  doc.setLineWidth(1.4)
  doc.setDrawColor(...INK)
  doc.lines([[7, -5.5], [7, 5.5]], M, 20, [1, 1], 'S')
  doc.setDrawColor(...RED)
  doc.lines([[4.7, -3.7], [4.7, 3.7]], M + 2.3, 23.5, [1, 1], 'S')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(...INK)
  doc.text(site.legalName.toUpperCase(), M + 18, 18)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...MUTED)
  doc.text([`${site.address.line1}, ${site.address.line2}`, site.address.postal, `${site.email} · ${site.phones[0].display}`], M + 18, 22.5)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...RED)
  doc.text('PROVISIONAL INVOICE', pageW - M, 18, { align: 'right' })
  doc.setFontSize(8.5)
  doc.setTextColor(...INK)
  const created = new Date(order.createdAt).toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', dateStyle: 'long', timeStyle: 'short' })
  const meta: [string, string][] = [
    ['Invoice no.', order.invoiceNumber],
    ['Order ref.', order.reference],
    ['Date', `${created} EAT`],
    ['Payment', 'Unpaid - awaiting confirmation'],
  ]
  meta.forEach(([k, v], i) => {
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...MUTED)
    doc.text(k, pageW - M - 62, 24 + i * 4.2)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...INK)
    doc.text(v, pageW - M, 24 + i * 4.2, { align: 'right' })
  })

  doc.setDrawColor(...INK)
  doc.setLineWidth(0.6)
  doc.line(M, 42, pageW - M, 42)

  const c = order.customer
  doc.setFontSize(7.5)
  doc.setTextColor(...MUTED)
  doc.setFont('helvetica', 'bold')
  doc.text('BILL TO', M, 49)
  doc.text('DELIVER TO', pageW / 2, 49)
  doc.setFontSize(9)
  doc.setTextColor(...INK)
  doc.setFont('helvetica', 'bold')
  doc.text(c.fullName, M, 54)
  doc.setFont('helvetica', 'normal')
  doc.text([c.phone, c.email], M, 58.5)
  const deliver = doc.splitTextToSize(`${c.address}\n${c.town}, ${c.county} County${c.instructions ? `\nNote: ${c.instructions}` : ''}`, pageW / 2 - M)
  doc.text(deliver, pageW / 2, 54)

  const tableStart = Math.max(70, 54 + deliver.length * 4.2 + 4)
  autoTable(doc, {
    startY: tableStart,
    margin: { left: M, right: M },
    head: [['Description', 'Gauge', 'Colour', 'Length', 'Qty', 'Unit price', 'Line total']],
    body: order.lines.map((l) => [
      l.note ? `${l.name}\n${l.note}` : l.name,
      l.gauge ?? '-',
      l.colour ?? '-',
      l.length ? `${l.length} m` : '-',
      String(l.quantity),
      l.unitPrice !== null ? `${kes(l.unitPrice)}\n${UNIT_LABEL[l.unit]}` : 'Quote',
      l.lineTotal !== null ? kes(l.lineTotal) : 'Quote',
    ]),
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2.2, textColor: INK, lineColor: [212, 217, 220], lineWidth: 0.1 },
    headStyles: { fillColor: [228, 231, 233], textColor: INK, fontStyle: 'bold' },
    columnStyles: { 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right', fontStyle: 'bold' } },
  })

  // @ts-expect-error lastAutoTable is attached by the plugin
  let y: number = doc.lastAutoTable.finalY + 8
  const totals: [string, string][] = [
    ['Subtotal', kes(order.subtotal)],
    ['Delivery', order.deliveryFee !== null ? kes(order.deliveryFee) : 'To be confirmed'],
  ]
  doc.setFontSize(9)
  totals.forEach(([k, v]) => {
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...MUTED)
    doc.text(k, pageW - M - 60, y)
    doc.setTextColor(...INK)
    doc.text(v, pageW - M, y, { align: 'right' })
    y += 5
  })
  doc.setLineWidth(0.5)
  doc.line(pageW - M - 60, y - 2, pageW - M, y - 2)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Grand total', pageW - M - 60, y + 3.5)
  doc.text(kes(order.grandTotal), pageW - M, y + 3.5, { align: 'right' })
  y += 14

  if (y > 240) {
    doc.addPage()
    y = 20
  }
  doc.setLineWidth(0.3)
  const notice = doc.splitTextToSize(PROVISIONAL_NOTICE, pageW - M * 2 - 6)
  doc.rect(M, y, pageW - M * 2, notice.length * 3.6 + 5)
  doc.setFontSize(7.5)
  doc.text(notice, M + 3, y + 4.5)
  y += notice.length * 3.6 + 12

  doc.setFontSize(7.5)
  doc.setTextColor(...MUTED)
  doc.text('TERMS & CONDITIONS', M, y)
  doc.setFont('helvetica', 'normal')
  y += 4.5
  INVOICE_TERMS.forEach((t, i) => {
    const wrapped = doc.splitTextToSize(`${i + 1}. ${t}`, pageW - M * 2)
    doc.text(wrapped, M, y)
    y += wrapped.length * 3.5 + 0.8
  })

  doc.save(`${order.invoiceNumber}.pdf`)
}
