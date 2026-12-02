import { formatBDT } from '@/lib/calculations/financialCalculations'
import { Sale } from '@/types/sales'
import { ShopkeeperDeliveryItem, ShopkeeperTransactionType } from '@/types/shopkeepers'

const DEFAULT_BUSINESS_NAME = 'Aparajita Garments & Wholesale'

/**
 * Normalizes local Bangladesh and international phone strings into
 * WhatsApp wa.me-compatible numeric format (digits only, with country code).
 */
export function formatWhatsAppPhone(rawPhone?: string | null): string | null {
  if (!rawPhone) return null
  let digits = rawPhone.replace(/\D/g, '')
  if (!digits) return null

  if (digits.startsWith('00')) {
    digits = digits.slice(2)
  }

  // Bangladesh mobile format: 01XXXXXXXXX -> 8801XXXXXXXXX
  if (digits.length === 11 && digits.startsWith('01')) {
    return `88${digits}`
  }

  // Bangladesh mobile missing leading 0: 1XXXXXXXXX -> 8801XXXXXXXXX
  if (digits.length === 10 && digits.startsWith('1')) {
    return `880${digits}`
  }

  if (digits.length >= 10) {
    return digits
  }

  return null
}

/**
 * Builds a wa.me deep link URL for a normalized phone number and message text.
 */
export function buildWhatsAppUrl(phone: string | null | undefined, message: string): string {
  const normalized = formatWhatsAppPhone(phone)
  const encodedText = encodeURIComponent(message)
  return normalized
    ? `https://wa.me/${normalized}?text=${encodedText}`
    : `https://wa.me/?text=${encodedText}`
}

/**
 * Formats a wholesale/retail sales invoice for 1-click WhatsApp sharing.
 */
export function buildSaleInvoiceWhatsAppMessage(
  sale: Sale,
  businessName: string = DEFAULT_BUSINESS_NAME
): string {
  const totalPieces = sale.items?.reduce((sum, item) => sum + (item.quantityPieces ?? 0), 0) ?? 0
  const itemLines = (sale.items ?? []).map(
    (item) =>
      `• ${item.productName} (${item.size}) × ${item.quantityPieces} pcs — ${formatBDT(item.lineTotal)}`
  )

  const lines = [
    `*${businessName}*`,
    `*Sales Invoice: ${sale.invoiceNumber}*`,
    `Date: ${sale.date}`,
    `Customer: ${sale.customerName}`,
    '',
    '*Items:*',
    ...itemLines,
    '',
    `Total Pieces: ${totalPieces} pcs`,
    `Subtotal: ${formatBDT(sale.subtotal)}`,
  ]

  if (sale.discount > 0) {
    lines.push(`Discount: - ${formatBDT(sale.discount)}`)
  }

  lines.push(
    `*Net Total: ${formatBDT(sale.totalAmount)}*`,
    `Paid (${sale.paymentMethod.toUpperCase()}): ${formatBDT(sale.paidAmount)}`,
    sale.outstandingBalance > 0
      ? `*Balance Due: ${formatBDT(sale.outstandingBalance)}*`
      : 'Status: Paid in Full',
    '',
    'Thank you for your business!'
  )

  return lines.join('\n')
}

export interface DeliveryChallanWhatsAppParams {
  deliveryNumber: string
  date: string
  shopName: string
  marketName?: string
  transactionType: ShopkeeperTransactionType
  items: ShopkeeperDeliveryItem[]
  totalPieces: number
  totalAmount: number
  paidAmount: number
  outstandingAmount: number
  businessName?: string
}

/**
 * Formats a wholesale delivery challan summary for WhatsApp sharing.
 */
export function buildDeliveryChallanWhatsAppMessage({
  deliveryNumber,
  date,
  shopName,
  marketName,
  transactionType,
  items,
  totalPieces,
  totalAmount,
  paidAmount,
  outstandingAmount,
  businessName = DEFAULT_BUSINESS_NAME,
}: DeliveryChallanWhatsAppParams): string {
  const itemLines = items.map(
    (item) =>
      `• ${item.productName} (Size ${item.size}) × ${item.quantityPieces} pcs @ ${formatBDT(item.pricePerPiece)} = ${formatBDT(item.lineTotal)}`
  )

  const agreementLabel = transactionType === 'consignment' ? 'Consignment' : 'Credit Sale'

  const lines = [
    `*${businessName}*`,
    `*Delivery Challan: ${deliveryNumber}*`,
    `Date: ${date}`,
    `Shop: ${shopName}${marketName ? ` (${marketName})` : ''}`,
    `Agreement: ${agreementLabel}`,
    '',
    '*Dispatched Garments:*',
    ...itemLines,
    '',
    `Total Quantity: ${totalPieces} pcs`,
    `*Delivery Value: ${formatBDT(totalAmount)}*`,
  ]

  if (paidAmount > 0) {
    lines.push(`Upfront Paid: ${formatBDT(paidAmount)}`)
  }

  lines.push(
    outstandingAmount > 0
      ? `*Receivable Balance: ${formatBDT(outstandingAmount)}*`
      : 'Status: Settled',
    '',
    'Please verify pieces upon delivery. Thank you!'
  )

  return lines.join('\n')
}

export interface DueReminderWhatsAppParams {
  partyName: string
  partyTypeLabel?: 'Wholesale Partner' | 'Valued Customer'
  marketName?: string
  totalBilled: number
  totalPaid: number
  outstandingBalance: number
  consignmentPiecesHeld?: number
  businessName?: string
}

/**
 * Formats an account balance & due payment reminder for shopkeepers or retail customers.
 */
export function buildDueReminderWhatsAppMessage({
  partyName,
  partyTypeLabel = 'Wholesale Partner',
  marketName,
  totalBilled,
  totalPaid,
  outstandingBalance,
  consignmentPiecesHeld = 0,
  businessName = DEFAULT_BUSINESS_NAME,
}: DueReminderWhatsAppParams): string {
  const lines = [
    `*${businessName}*`,
    '*Account Balance & Payment Reminder*',
    '',
    `Dear ${partyName}${marketName ? ` (${marketName})` : ''},`,
    `Here is your current ${partyTypeLabel.toLowerCase()} account summary:`,
    '',
    `Total Billed / Delivered: ${formatBDT(totalBilled)}`,
    `Total Payments Received: ${formatBDT(totalPaid)}`,
  ]

  if (consignmentPiecesHeld > 0) {
    lines.push(`Consignment Stock Held: ${consignmentPiecesHeld.toLocaleString()} pcs`)
  }

  lines.push(
    outstandingBalance > 0
      ? `*Current Outstanding Due: ${formatBDT(outstandingBalance)}*`
      : 'Current Outstanding Due: Settled (৳ 0.00)',
    '',
    outstandingBalance > 0
      ? 'Kindly arrange settlement at your earliest convenience. Please share the payment reference once sent. Thank you!'
      : 'Thank you for keeping your account settled with us!'
  )

  return lines.join('\n')
}
