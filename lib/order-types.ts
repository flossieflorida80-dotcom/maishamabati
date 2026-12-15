import type { PricedLine } from './pricing'

export interface OrderCustomer {
  fullName: string
  phone: string
  email: string
  county: string
  town: string
  address: string
  instructions: string
}

export interface Order {
  reference: string
  invoiceNumber: string
  createdAt: string
  customer: OrderCustomer
  lines: PricedLine[]
  subtotal: number
  deliveryFee: number | null
  grandTotal: number
  hasQuoteItems: boolean
  paymentStatus: 'Unpaid — awaiting confirmation'
}

export const PROVISIONAL_NOTICE =
  "THIS IS A PROVISIONAL ORDER INVOICE. GOODS AND DELIVERY ARE SUBJECT TO ORDER CONFIRMATION AND THE COMPANY'S PAYMENT TERMS. THIS DOCUMENT DOES NOT CONFIRM THAT PAYMENT HAS BEEN RECEIVED."

export const INVOICE_TERMS = [
  'Prices are in Kenya Shillings (KES) and are subject to confirmation by the Maisha Mabati sales team.',
  'Goods are released only after payment is received in line with the company payment terms.',
  'Delivery charges, schedules and site access will be confirmed by the sales team.',
  'Items marked "Quote" will be priced and confirmed before any payment is requested.',
  'Please inspect goods on delivery and report any discrepancies immediately.',
]
