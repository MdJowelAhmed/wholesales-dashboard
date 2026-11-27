import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { productsRepository } from '@/mocks/repositories/productsRepository'
import { toast } from 'sonner'
import { handleFormValidationError } from '@/lib/utils'

const variantSchema = z.object({
  size: z.string().min(1, 'Size or format is required (e.g. 16-20, 22-26, 28-32)'),
  color: z.string().optional(),
  pricePerPiece: z.coerce.number().positive('Price per piece must be greater than 0'),
  costPerPiece: z.coerce.number().min(0, 'Cost cannot be negative').optional(),
  stockPieces: z.coerce.number().int().min(0, 'Stock cannot be negative'),
})

type VariantFormData = z.infer<typeof variantSchema>

interface AddVariantDialogProps {
  productId: string
  productCode: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function AddVariantDialog({
  productId,
  productCode,
  open,
  onOpenChange,
  onSuccess,
}: AddVariantDialogProps): React.JSX.Element {
  const [loading, setLoading] = useState(false)
  const [availableSizes, setAvailableSizes] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<VariantFormData>({
    resolver: zodResolver(variantSchema),
    defaultValues: {
      size: '20',
      color: '',
      pricePerPiece: 300,
      costPerPiece: 185,
      stockPieces: 50,
    },
  })

  React.useEffect(() => {
    productsRepository.listSizes().then((sizes) => {
      setAvailableSizes(sizes)
      if (sizes.length > 0) {
        setValue('size', sizes[0])
      }
    })
  }, [setValue])

  const onSubmit = async (data: VariantFormData) => {
    setLoading(true)
    try {
      const sku = data.color
        ? `${productCode}-${data.size}-${data.color.toUpperCase().replace(/\s+/g, '')}`
        : `${productCode}-${data.size}`

      await productsRepository.addVariant(productId, {
        sku,
        size: data.size,
        color: data.color || undefined,
        pricePerPiece: data.pricePerPiece,
        costPerPiece: data.costPerPiece || 0,
        stockPieces: data.stockPieces,
        isActive: true,
      })

      toast.success('Variant added', {
        description: `Size ${data.size} added with per-piece price ৳${data.pricePerPiece}.`,
      })
      reset()
      onOpenChange(false)
      onSuccess()
    } catch {
      toast.error('Failed to add variant')
    } finally {
      setLoading(false)
    }
  }

  const onInvalid = (formErrors: Record<string, unknown>) => {
    handleFormValidationError(formErrors, 'Cannot Add Variant')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Garment Variant ({productCode})</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Size Format *
              </label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                {...register('size')}
              >
                {availableSizes.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>
              {errors.size && (
                <p className="text-[11px] text-destructive">{errors.size.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Color (Optional)
              </label>
              <Input placeholder="e.g. Navy Blue" {...register('color')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Per-Piece Price (৳) *
              </label>
              <Input
                type="number"
                step="any"
                placeholder="300"
                {...register('pricePerPiece', { valueAsNumber: true })}
              />
              {errors.pricePerPiece && (
                <p className="text-[11px] text-destructive">
                  {errors.pricePerPiece.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Cost Per Piece (৳)
              </label>
              <Input
                type="number"
                step="any"
                placeholder="185"
                {...register('costPerPiece', { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">
              Initial Stock Pieces *
            </label>
            <Input
              type="number"
              placeholder="50"
              {...register('stockPieces', { valueAsNumber: true })}
            />
            {errors.stockPieces && (
              <p className="text-[11px] text-destructive">{errors.stockPieces.message}</p>
            )}
          </div>

          <DialogFooter className="pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Variant'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
