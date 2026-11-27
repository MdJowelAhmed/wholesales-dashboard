import { z } from 'zod'

export const dispatchSchema = z.object({
  shopkeeperId: z.string().min(1, 'Please select a wholesale shopkeeper'),
  date: z.string().min(1, 'Date is required'),
  transactionType: z.enum(['credit_sale', 'consignment']),
  productId: z.string().min(1, 'Select a product'),
  variantId: z.string().min(1, 'Select a size variant'),
  quantityPieces: z.coerce.number().int().positive('Quantity must be at least 1 piece'),
  pricePerPiece: z.coerce.number().positive('Per-piece price must be greater than 0'),
  paidAmount: z.coerce.number().min(0).optional().default(0),
  notes: z.string().optional(),
})

export type DispatchFormData = z.infer<typeof dispatchSchema>
