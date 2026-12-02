import { describe, it, expect } from 'vitest'
import {
  formatWhatsAppPhone,
  buildWhatsAppUrl,
  buildSaleInvoiceWhatsAppMessage,
  buildDeliveryChallanWhatsAppMessage,
  buildDueReminderWhatsAppMessage,
} from './whatsappShare'
import { Sale } from '@/types/sales'

describe('whatsappShare utilities', () => {
  describe('formatWhatsAppPhone', () => {
    it('normalizes Bangladesh local and international formats cleanly', () => {
      expect(formatWhatsAppPhone('+880 1715-998877')).toBe('8801715998877')
      expect(formatWhatsAppPhone('01715-998877')).toBe('8801715998877')
      expect(formatWhatsAppPhone('1715998877')).toBe('8801715998877')
      expect(formatWhatsAppPhone('008801817223344')).toBe('8801817223344')
      expect(formatWhatsAppPhone('+44 7911 123456')).toBe('447911123456')
    })

    it('returns null for empty or invalid short numbers', () => {
      expect(formatWhatsAppPhone(undefined)).toBeNull()
      expect(formatWhatsAppPhone('')).toBeNull()
      expect(formatWhatsAppPhone('12345')).toBeNull()
    })
  })

  describe('buildWhatsAppUrl', () => {
    it('creates wa.me URL with normalized phone and encoded text', () => {
      const url = buildWhatsAppUrl('01715-998877', 'Hello Invoice #1')
      expect(url).toBe('https://wa.me/8801715998877?text=Hello%20Invoice%20%231')
    })

    it('falls back to wa.me/?text=... when phone is missing', () => {
      const url = buildWhatsAppUrl('', 'Hello World')
      expect(url).toBe('https://wa.me/?text=Hello%20World')
    })
  })

  describe('buildSaleInvoiceWhatsAppMessage', () => {
    it('formats sales invoice summary with items, discount, and due balance', () => {
      const sale: Sale = {
        id: 'sale-1',
        invoiceNumber: 'INV-2026-001',
        date: '2026-12-02',
        customerType: 'wholesale_shopkeeper',
        customerId: 'sk-1',
        customerName: 'Maya Garments Hub',
        customerPhone: '+880 1715-998877',
        saleType: 'wholesale_credit',
        items: [
          {
            id: 'item-1',
            productId: 'p-1',
            productName: 'Cotton Polo Shirt',
            variantId: 'v-1',
            sku: 'CPS-L',
            size: 'L',
            quantityPieces: 50,
            pricePerPiece: 250,
            discount: 0,
            lineTotal: 12500,
          },
        ],
        subtotal: 12500,
        discount: 500,
        totalAmount: 12000,
        paidAmount: 7000,
        outstandingBalance: 5000,
        paymentMethod: 'bkash',
        status: 'partial',
        createdAt: '2026-12-02T00:00:00Z',
        updatedAt: '2026-12-02T00:00:00Z',
      }

      const msg = buildSaleInvoiceWhatsAppMessage(sale)
      expect(msg).toContain('*Sales Invoice: INV-2026-001*')
      expect(msg).toContain('Maya Garments Hub')
      expect(msg).toContain('Cotton Polo Shirt (L) × 50 pcs')
      expect(msg).toContain('Discount: -')
      expect(msg).toContain('*Balance Due:')
      expect(msg).toContain('Paid (BKASH):')
    })
  })

  describe('buildDeliveryChallanWhatsAppMessage', () => {
    it('formats wholesale challan details accurately', () => {
      const msg = buildDeliveryChallanWhatsAppMessage({
        deliveryNumber: 'CHL-901',
        date: '2026-12-02',
        shopName: 'Rahman Fashion',
        marketName: 'Islampur Market',
        transactionType: 'consignment',
        items: [
          {
            id: 'd-1',
            productId: 'p-1',
            productName: 'Denim Jeans',
            variantId: 'v-1',
            sku: 'DJ-32',
            size: '32',
            quantityPieces: 40,
            pricePerPiece: 500,
            lineTotal: 20000,
            returnedPieces: 0,
            sellableReturnedPieces: 0,
            damagedReturnedPieces: 0,
          },
        ],
        totalPieces: 40,
        totalAmount: 20000,
        paidAmount: 0,
        outstandingAmount: 20000,
      })

      expect(msg).toContain('*Delivery Challan: CHL-901*')
      expect(msg).toContain('Rahman Fashion (Islampur Market)')
      expect(msg).toContain('Agreement: Consignment')
      expect(msg).toContain('Total Quantity: 40 pcs')
      expect(msg).toContain('*Receivable Balance:')
    })
  })

  describe('buildDueReminderWhatsAppMessage', () => {
    it('formats due reminder with consignment stock and settled/due status', () => {
      const dueMsg = buildDueReminderWhatsAppMessage({
        partyName: 'Karim Enterprise',
        marketName: 'Keraniganj',
        totalBilled: 50000,
        totalPaid: 35000,
        outstandingBalance: 15000,
        consignmentPiecesHeld: 60,
      })
      expect(dueMsg).toContain('Dear Karim Enterprise (Keraniganj)')
      expect(dueMsg).toContain('Consignment Stock Held: 60 pcs')
      expect(dueMsg).toContain('*Current Outstanding Due:')
      expect(dueMsg).toContain('Kindly arrange settlement')

      const settledMsg = buildDueReminderWhatsAppMessage({
        partyName: 'Boutique One',
        partyTypeLabel: 'Valued Customer',
        totalBilled: 10000,
        totalPaid: 10000,
        outstandingBalance: 0,
      })
      expect(settledMsg).toContain('Settled')
    })
  })
})
