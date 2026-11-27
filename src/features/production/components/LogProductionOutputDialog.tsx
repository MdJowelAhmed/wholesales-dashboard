import React, { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Scissors } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { productionRepository } from '@/mocks/repositories/productionRepository'
import { Product } from '@/types/products'
import { Employee } from '@/types/employees'
import { ProductionOrder } from '@/types/production'
import { formatBDT, calculateEmployeeWage } from '@/lib/calculations/financialCalculations'
import { toast } from 'sonner'
import { getTodayDateString, handleFormValidationError } from '@/lib/utils'
import { entrySchema, type EntryFormData } from './productionOutputSchema'
import { ProductionWageCalculationCard } from './ProductionWageCalculationCard'
import { ProductionAssignmentSelectors } from './ProductionAssignmentSelectors'
import { ProductionQuantityInputs } from './ProductionQuantityInputs'

interface LogProductionOutputDialogProps {
  orders: ProductionOrder[]
  products: Product[]
  employees: Employee[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function LogProductionOutputDialog({
  orders,
  products,
  employees,
  open,
  onOpenChange,
  onSuccess,
}: LogProductionOutputDialogProps): React.JSX.Element {
  const [loading, setLoading] = useState(false)

  const defaultOrder = orders[0]
  const defaultProduct = products.find((p) => p.id === defaultOrder?.productId) || products[0]
  const defaultVariant = defaultProduct?.variants[0]
  const defaultEmployee = employees[0]

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    getValues,
  } = useForm<EntryFormData>({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      productionDate: getTodayDateString(),
      orderCode: defaultOrder?.orderCode || 'PO-2026-BPS',
      productId: defaultProduct?.id || '',
      variantId: defaultVariant?.id || '',
      employeeId: defaultEmployee?.id || '',
      inputUnit: 'piece',
      inputQuantity: 60,
      applicableWageRate: defaultEmployee?.ratePerPiece || 18,
      goodQuantityPieces: 60,
      damagedQuantityPieces: 0,
      notes: 'Completed standard sewing batch',
    },
  })

  const selectedProductId = useWatch({ control, name: 'productId' })
  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0]
  const inputUnit = useWatch({ control, name: 'inputUnit' })
  const inputQuantity = useWatch({ control, name: 'inputQuantity' }) || 0
  const applicableWageRate = useWatch({ control, name: 'applicableWageRate' }) || 0
  const goodPieces = useWatch({ control, name: 'goodQuantityPieces' }) || 0

  React.useEffect(() => {
    if (open) {
      if (orders.length > 0 && !getValues('orderCode')) {
        setValue('orderCode', orders[0].orderCode)
      }
      if (products.length > 0 && !getValues('productId')) {
        setValue('productId', products[0].id)
        if (products[0].variants?.length > 0) {
          setValue('variantId', products[0].variants[0].id)
        }
      }
      if (employees.length > 0 && !getValues('employeeId')) {
        setValue('employeeId', employees[0].id)
        const rate = inputUnit === 'dozen' ? employees[0].ratePerDozen : employees[0].ratePerPiece
        if (rate) setValue('applicableWageRate', rate)
      }
    }
  }, [open, orders, products, employees, setValue, getValues, inputUnit])

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const prodId = e.target.value
    setValue('productId', prodId)
    const prod = products.find((p) => p.id === prodId)
    if (prod && prod.variants.length > 0) {
      setValue('variantId', prod.variants[0].id)
    }
  }

  const handleEmployeeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const empId = e.target.value
    setValue('employeeId', empId)
    const emp = employees.find((em) => em.id === empId)
    if (emp) {
      if (inputUnit === 'dozen' && emp.ratePerDozen) {
        setValue('applicableWageRate', emp.ratePerDozen)
      } else if (emp.ratePerPiece) {
        setValue('applicableWageRate', emp.ratePerPiece)
      }
    }
  }

  const totalCalculatedPieces = inputUnit === 'dozen' ? inputQuantity * 12 : inputQuantity
  const estimatedWage =
    inputUnit === 'dozen'
      ? calculateEmployeeWage({
          rateType: 'dozen',
          baseRate: applicableWageRate,
          completedPieces: totalCalculatedPieces,
        })
      : calculateEmployeeWage({
          rateType: 'piece',
          baseRate: applicableWageRate,
          completedPieces: goodPieces,
        })

  const onSubmit = async (data: EntryFormData) => {
    setLoading(true)
    try {
      const prod = products.find((p) => p.id === data.productId)
      const variant = prod?.variants.find((v) => v.id === data.variantId)
      const emp = employees.find((e) => e.id === data.employeeId)

      await productionRepository.createProductionEntry({
        productionDate: data.productionDate,
        orderCode: data.orderCode,
        productId: data.productId,
        productName: prod ? prod.name : 'Finished Garment',
        variantId: data.variantId,
        sku: variant?.sku || `${prod?.code}-${variant?.size}`,
        size: variant?.size || '18',
        employeeId: data.employeeId,
        employeeName: emp ? emp.name : 'Sewing Operator',
        inputUnit: data.inputUnit,
        inputQuantity: data.inputQuantity,
        applicableWageRate: data.applicableWageRate,
        goodQuantityPieces: data.goodQuantityPieces,
        damagedQuantityPieces: data.damagedQuantityPieces,
        notes: data.notes,
      })

      toast.success(
        `Logged ${data.goodQuantityPieces} pcs. Wage earned: ${formatBDT(estimatedWage)}`
      )
      reset()
      onOpenChange(false)
      onSuccess()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to log production output')
    } finally {
      setLoading(false)
    }
  }

  const onInvalid = (formErrors: any) => {
    handleFormValidationError(formErrors, 'Cannot Log Production Output')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scissors className="h-5 w-5 text-primary" />
            Log Daily Output & Tailor Wages
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">Date *</label>
              <Input type="date" {...register('productionDate')} />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground">
                Production Order *
              </label>
              <select
                {...register('orderCode')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.orderCode}>
                    {o.orderCode} ({o.productName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ProductionAssignmentSelectors
            products={products}
            employees={employees}
            selectedProduct={selectedProduct}
            selectedProductId={selectedProductId}
            onProductChange={handleProductChange}
            onEmployeeChange={handleEmployeeChange}
            register={register}
          />

          <ProductionQuantityInputs inputUnit={inputUnit} register={register} />

          <ProductionWageCalculationCard estimatedWage={estimatedWage} />

          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground">Notes / Batch Remarks</label>
            <Input placeholder="Batch notes, machine #, QC remarks" {...register('notes')} />
          </div>

          <DialogFooter className="pt-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Logging...' : 'Confirm Output'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
