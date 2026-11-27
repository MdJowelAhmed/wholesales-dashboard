import { z } from 'zod'
import { FieldErrors } from 'react-hook-form'
import { Product } from '@/types/products'
import { Customer } from '@/types/sales'
import { getTodayDateString } from '@/lib/utils'

export const itemSchema = z.object({
  productId: z.string().optional(),
  variantId: z.string().min(1, 'Please select a garment variant'),
  quantityPieces: z.coerce
    .number({ invalid_type_error: 'Quantity must be a number' })
    .int('Quantity must be whole pieces')
    .positive('Quantity must be at least 1 piece'),
  pricePerPiece: z.coerce
    .number({ invalid_type_error: 'Price must be a number' })
    .positive('Price must be greater than 0'),
  discount: z.coerce
    .number({ invalid_type_error: 'Discount must be a number' })
    .min(0, 'Discount cannot be negative')
    .optional()
    .default(0),
})

export const saleSchema = z.object({
  date: z.string().min(1, 'Invoice date is required'),
  customerType: z.enum(['retail_customer', 'wholesale_shopkeeper']),
  partyId: z.string().optional(),
  customerName: z.string().min(2, 'Customer / Shop name is required (min 2 characters)'),
  customerPhone: z.string().optional(),
  saleType: z.enum(['own_shop', 'wholesale_credit']),
  items: z.array(itemSchema).min(1, 'At least one garment item is required'),
  orderDiscount: z.coerce
    .number({ invalid_type_error: 'Discount must be a number' })
    .min(0, 'Order discount cannot be negative')
    .optional()
    .default(0),
  paidAmount: z.coerce
    .number({ invalid_type_error: 'Paid amount must be a number' })
    .min(0, 'Paid amount cannot be negative')
    .optional()
    .default(0),
  paymentMethod: z.enum(['cash', 'bank_transfer', 'cheque', 'bkash', 'nagad']),
  notes: z.string().optional(),
})

export type SaleFormData = z.infer<typeof saleSchema>
export type SaleItemFormData = z.infer<typeof itemSchema>

export function getDefaultSaleFormData(
  firstProduct?: Product,
  firstCustomer?: Customer
): SaleFormData {
  const firstVariant = firstProduct?.variants?.[0]
  return {
    date: getTodayDateString(),
    customerType: 'retail_customer',
    partyId: firstCustomer?.id || '',
    customerName: firstCustomer?.name || 'Walk-in Customer',
    customerPhone: firstCustomer?.phone || '+880 1711-000000',
    saleType: 'own_shop',
    items: [
      {
        productId: firstProduct?.id || '',
        variantId: firstVariant?.id || '',
        quantityPieces: 50,
        pricePerPiece: firstVariant?.pricePerPiece || 280,
        discount: 0,
      },
    ],
    orderDiscount: 0,
    paidAmount: 5000,
    paymentMethod: 'cash',
    notes: 'Counter sales voucher',
  }
}

export function formatSaleInvoiceItems(items: SaleItemFormData[], products: Product[]) {
  return items.map((it) => {
    const prod = products.find((p) => p.variants.some((v) => v.id === it.variantId))
    const variant = prod?.variants.find((v) => v.id === it.variantId)
    return {
      productId: prod ? prod.id : it.productId || 'unknown',
      productName: prod ? prod.name : 'Finished Garment',
      variantId: it.variantId,
      sku: variant ? variant.sku : 'SKU-GEN',
      size: variant ? variant.size : 'M',
      color: variant?.color,
      quantityPieces: Number(it.quantityPieces) || 1,
      pricePerPiece: Number(it.pricePerPiece) || (variant?.pricePerPiece ?? 280),
      discount: Number(it.discount) || 0,
    }
  })
}

export function getSaleFormFirstErrorMessage(formErrors: FieldErrors<SaleFormData>): string {
  if (formErrors.customerName?.message) return String(formErrors.customerName.message)
  if (formErrors.date?.message) return String(formErrors.date.message)
  if (formErrors.items) {
    if (Array.isArray(formErrors.items)) {
      const itemErr = formErrors.items.find(Boolean)
      if (itemErr) {
        const firstField = Object.values(itemErr)[0] as { message?: string }
        if (firstField?.message) return String(firstField.message)
      }
    } else if (typeof formErrors.items.message === 'string') {
      return formErrors.items.message
    }
  }
  if (formErrors.orderDiscount?.message) return String(formErrors.orderDiscount.message)
  if (formErrors.paidAmount?.message) return String(formErrors.paidAmount.message)
  return 'Please check the highlighted fields.'
}
