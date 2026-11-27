import React, { useState, useEffect } from 'react'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ShoppingBag } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { salesRepository } from '@/mocks/repositories/salesRepository'
import { Product } from '@/types/products'
import { Customer } from '@/types/sales'
import { Shopkeeper } from '@/types/shopkeepers'
import {
  formatBDT,
  calculateInvoiceTotal,
} from '@/lib/calculations/financialCalculations'
import { toast } from 'sonner'
import {
  saleSchema,
  type SaleFormData,
  getDefaultSaleFormData,
  formatSaleInvoiceItems,
  getSaleFormFirstErrorMessage,
} from './saleInvoiceSchema'
import { SaleInvoiceItemsFieldArray } from './SaleInvoiceItemsFieldArray'
import { SaleInvoiceSummaryCard } from './SaleInvoiceSummaryCard'
import { CustomerChannelSelector } from './CustomerChannelSelector'
import { SaleCustomerDetailsFields } from './SaleCustomerDetailsFields'

interface CreateSaleInvoiceDialogProps {
  products: Product[]
  customers: Customer[]
  shopkeepers: Shopkeeper[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateSaleInvoiceDialog({
  products,
  customers,
  shopkeepers,
  open,
  onOpenChange,
  onSuccess,
}: CreateSaleInvoiceDialogProps): React.JSX.Element {
  const [loading, setLoading] = useState(false)

  const defaultValues = React.useMemo<SaleFormData>(
    () => getDefaultSaleFormData(products[0], customers[0]),
    [customers, products]
  )

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    getValues,
    formState: { errors },
  } = useForm<SaleFormData>({
    resolver: zodResolver(saleSchema),
    defaultValues,
  })

  // Whenever dialog opens, ensure items are initialized with valid available products
  useEffect(() => {
    if (open && products.length > 0) {
      const currentItems = getValues('items') || []
      const hasValidVariant = currentItems.length > 0 && Boolean(currentItems[0]?.variantId)
      if (!hasValidVariant) {
        reset(getDefaultSaleFormData(products[0], customers[0]))
      }
    }
  }, [open, products, customers, getValues, reset])

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  })

  const customerType = useWatch({ control, name: 'customerType' })
  const partyId = useWatch({ control, name: 'partyId' })
  const watchItems = useWatch({ control, name: 'items' }) || []
  const orderDiscount = useWatch({ control, name: 'orderDiscount' }) || 0
  const paidAmount = useWatch({ control, name: 'paidAmount' }) || 0

  const handleCustomerTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as 'retail_customer' | 'wholesale_shopkeeper'
    setValue('customerType', val)
    if (val === 'wholesale_shopkeeper') {
      setValue('saleType', 'wholesale_credit')
      if (shopkeepers.length > 0) {
        setValue('partyId', shopkeepers[0].id)
        setValue('customerName', shopkeepers[0].shopName)
        setValue('customerPhone', shopkeepers[0].phone)
      }
    } else {
      setValue('saleType', 'own_shop')
      if (customers.length > 0) {
        setValue('partyId', customers[0].id)
        setValue('customerName', customers[0].name)
        setValue('customerPhone', customers[0].phone)
      }
    }
  }

  const handlePartySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const pId = e.target.value
    setValue('partyId', pId)
    if (customerType === 'wholesale_shopkeeper') {
      const sk = shopkeepers.find((s) => s.id === pId)
      if (sk) {
        setValue('customerName', sk.shopName)
        setValue('customerPhone', sk.phone)
      }
    } else {
      const c = customers.find((cust) => cust.id === pId)
      if (c) {
        setValue('customerName', c.name)
        setValue('customerPhone', c.phone)
      }
    }
  }

  // Pure Financial calculations
  const calculationItems = watchItems.map((c) => ({
    quantityPieces: Number(c?.quantityPieces) || 0,
    pricePerPiece: Number(c?.pricePerPiece) || 0,
    discount: Number(c?.discount) || 0,
  }))
  const { subtotal, total } = calculateInvoiceTotal(calculationItems, Number(orderDiscount) || 0)
  const dueAmount = Math.max(0, total - (Number(paidAmount) || 0))

  const onInvalid = (formErrors: typeof errors) => {
    const message = getSaleFormFirstErrorMessage(formErrors)
    toast.error('Cannot Issue Invoice', { description: message })
  }

  const onSubmit = async (data: SaleFormData) => {
    setLoading(true)
    try {
      if (!data.items || data.items.length === 0) {
        toast.error('Validation Error', { description: 'Please add at least one garment item.' })
        setLoading(false)
        return
      }

      const formattedItems = formatSaleInvoiceItems(data.items, products)

      const inv = await salesRepository.createSale({
        date: data.date,
        customerType: data.customerType,
        customerId: data.partyId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        saleType: data.saleType,
        items: formattedItems,
        orderDiscount: data.orderDiscount,
        paidAmount: data.paidAmount,
        paymentMethod: data.paymentMethod,
        notes: data.notes,
      })

      toast.success('Sales invoice issued', {
        description: `Invoice ${inv.invoiceNumber} recorded for ${formatBDT(inv.totalAmount)}.`,
      })
      reset(getDefaultSaleFormData(products[0], customers[0]))
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Failed to issue sales invoice'
      toast.error('Failed to issue sales invoice', { description: errMsg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            Create Sales Invoice
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4 py-2">
          {/* Customer & Type Selector */}
          <CustomerChannelSelector
            customerType={customerType}
            partyId={partyId}
            customers={customers}
            shopkeepers={shopkeepers}
            onCustomerTypeChange={handleCustomerTypeChange}
            onPartySelect={handlePartySelect}
          />

          <SaleCustomerDetailsFields register={register} errors={errors} />

          {/* Line Items strictly per piece */}
          <SaleInvoiceItemsFieldArray
            products={products}
            fields={fields}
            watchItems={watchItems}
            append={append}
            remove={remove}
            register={register}
            setValue={setValue}
            errors={errors}
            defaultProduct={products[0]}
          />

          {/* Pricing & Payments Summary */}
          <SaleInvoiceSummaryCard
            subtotal={subtotal}
            total={total}
            dueAmount={dueAmount}
            register={register}
            errors={errors}
          />

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Issue Invoice'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
