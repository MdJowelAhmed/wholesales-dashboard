import React, { useState, useEffect, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CreditCard } from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { financeRepository } from '@/mocks/repositories/financeRepository'
import { shopkeepersRepository } from '@/mocks/repositories/shopkeepersRepository'
import { salesRepository } from '@/mocks/repositories/salesRepository'
import { suppliersRepository } from '@/mocks/repositories/suppliersRepository'
import { employeesRepository } from '@/mocks/repositories/employeesRepository'
import type { Shopkeeper } from '@/types/shopkeepers'
import type { Customer } from '@/types/sales'
import type { Supplier } from '@/types/suppliers'
import type { Employee } from '@/types/employees'
import { toast } from 'sonner'
import { formatBDT } from '@/lib/calculations/financialCalculations'
import { getTodayDateString, handleFormValidationError } from '@/lib/utils'
import { paymentSchema, type PaymentFormData } from './unifiedPaymentSchema'
import { PaymentPartySelectors } from './PaymentPartySelectors'
import { PaymentAmountFields } from './PaymentAmountFields'
import { getSelectedPartyDetails, resolvePartyName } from './paymentPartyUtils'

export type PaymentPartyType = PaymentFormData['partyType']

export interface RecordUnifiedPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  presetPartyType?: PaymentPartyType
  presetPartyId?: string
  lockParty?: boolean
  dialogTitle?: string
  defaultAmount?: number
  defaultNotes?: string
  lockedPartyLabel?: string
}

export function RecordUnifiedPaymentDialog({
  open,
  onOpenChange,
  onSuccess,
  presetPartyType,
  presetPartyId,
  lockParty = false,
  dialogTitle,
  defaultAmount = 5000,
  defaultNotes = '',
  lockedPartyLabel,
}: RecordUnifiedPaymentDialogProps): React.JSX.Element {
  const [loading, setLoading] = useState(false)
  const [shopkeepers, setShopkeepers] = useState<Shopkeeper[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])

  const resolvedPartyType = presetPartyType ?? 'shopkeeper'

  const defaultValues = useMemo<PaymentFormData>(
    () => ({
      partyType: resolvedPartyType,
      partyId: presetPartyId ?? '',
      date: getTodayDateString(),
      amount: defaultAmount,
      paymentMethod: 'cash',
      reference: '',
      notes: defaultNotes,
    }),
    [resolvedPartyType, presetPartyId, defaultAmount, defaultNotes]
  )

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues,
  })

  useEffect(() => {
    async function loadParties() {
      try {
        const [skList, custList, supList, empList] = await Promise.all([
          shopkeepersRepository.listShopkeepers(),
          salesRepository.listCustomers(),
          suppliersRepository.listSuppliers(),
          employeesRepository.listEmployees(),
        ])
        setShopkeepers(skList)
        setCustomers(custList)
        setSuppliers(supList)
        setEmployees(empList)

        if (presetPartyId) {
          setValue('partyType', resolvedPartyType)
          setValue('partyId', presetPartyId)
          return
        }

        if (resolvedPartyType === 'shopkeeper' && skList.length > 0) {
          setValue('partyId', skList[0].id)
        }
      } catch (err) {
        console.error('Failed to load parties for payment dialog', err)
      }
    }
    if (open) {
      reset(defaultValues)
      loadParties()
    }
  }, [open, setValue, reset, defaultValues, presetPartyId, resolvedPartyType])

  const selectedPartyType = useWatch({ control, name: 'partyType' })
  const selectedPartyId = useWatch({ control, name: 'partyId' })

  const handlePartyTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (lockParty) return
    const pType = e.target.value as PaymentPartyType
    setValue('partyType', pType)
    if (pType === 'shopkeeper' && shopkeepers.length > 0) setValue('partyId', shopkeepers[0].id)
    else if (pType === 'customer' && customers.length > 0) setValue('partyId', customers[0].id)
    else if (pType === 'supplier' && suppliers.length > 0) setValue('partyId', suppliers[0].id)
    else if (pType === 'employee' && employees.length > 0) setValue('partyId', employees[0].id)
  }

  const partyInfo = getSelectedPartyDetails({
    lockParty,
    lockedPartyLabel,
    resolvedPartyType,
    presetPartyId,
    selectedPartyType,
    selectedPartyId,
    shopkeepers,
    customers,
    suppliers,
    employees,
  })

  const onSubmit = async (data: PaymentFormData) => {
    try {
      setLoading(true)
      const partyName = resolvePartyName({
        partyType: data.partyType,
        partyId: data.partyId,
        lockedPartyLabel,
        shopkeepers,
        customers,
        suppliers,
        employees,
      })

      await financeRepository.recordPayment({
        date: data.date,
        partyType: data.partyType,
        partyId: data.partyId,
        partyName,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        reference: data.reference,
        notes: data.notes,
      })

      toast.success(
        `Recorded ${formatBDT(data.amount)} payment for ${partyName} (${data.partyType.toUpperCase()})`
      )
      reset(defaultValues)
      onOpenChange(false)
      onSuccess()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to record payment')
    } finally {
      setLoading(false)
    }
  }

  const onInvalid = (formErrors: Record<string, unknown>) => {
    handleFormValidationError(formErrors, 'Cannot Record Payment')
  }

  const isDisbursement = selectedPartyType === 'supplier' || selectedPartyType === 'employee'
  const title = dialogTitle ?? 'Record Transaction Payment'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <CreditCard className="h-5 w-5 text-primary" />
            {title}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4 py-2">
          <PaymentPartySelectors
            selectedPartyType={selectedPartyType}
            partyInfo={partyInfo}
            shopkeepers={shopkeepers}
            customers={customers}
            suppliers={suppliers}
            employees={employees}
            onPartyTypeChange={handlePartyTypeChange}
            register={register}
            errors={errors}
            lockParty={lockParty}
            lockedPartyLabel={lockedPartyLabel}
          />

          <PaymentAmountFields register={register} errors={errors} />

          <div className="text-xs text-muted-foreground p-2 rounded bg-muted/10">
            {isDisbursement ? (
              <span className="text-rose-600 dark:text-rose-400 font-medium">
                Cash outflow: reduces {selectedPartyType} outstanding payable liability.
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                Cash inflow: credits {selectedPartyType} ledger and reduces their due balance.
              </span>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !selectedPartyId}
              className="bg-primary text-primary-foreground"
            >
              {loading ? 'Recording...' : 'Record Payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
