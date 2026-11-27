import { z } from 'zod'

export const shopkeeperReturnSchema = z.object({
  deliveryId: z.string().min(1, 'Select a delivery'),
  variantId: z.string().min(1, 'Select an item to return'),
  returnQuantityPieces: z.coerce.number().int().positive('Return pieces must be at least 1'),
  condition: z.enum(['sellable', 'damaged']),
  reason: z.string().min(3, 'Return reason is required'),
})

export type ShopkeeperReturnFormData = z.infer<typeof shopkeeperReturnSchema>
