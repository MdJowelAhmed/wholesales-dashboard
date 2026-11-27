import type { Shopkeeper } from '@/types/shopkeepers'
import type { Customer } from '@/types/sales'
import type { Supplier } from '@/types/suppliers'
import type { Employee } from '@/types/employees'
import type { PaymentPartyType } from './RecordUnifiedPaymentDialog'

export interface SelectedPartyInfo {
  name: string
  balance: number
  label: string
}

export function getSelectedPartyDetails({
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
}: {
  lockParty: boolean
  lockedPartyLabel?: string
  resolvedPartyType: PaymentPartyType
  presetPartyId?: string
  selectedPartyType: PaymentPartyType
  selectedPartyId: string
  shopkeepers: Shopkeeper[]
  customers: Customer[]
  suppliers: Supplier[]
  employees: Employee[]
}): SelectedPartyInfo | null {
  if (lockParty && lockedPartyLabel) {
    const balance =
      resolvedPartyType === 'shopkeeper'
        ? shopkeepers.find((s) => s.id === presetPartyId)?.outstandingBalance ?? 0
        : resolvedPartyType === 'customer'
          ? customers.find((c) => c.id === presetPartyId)?.outstandingBalance ?? 0
          : resolvedPartyType === 'supplier'
            ? suppliers.find((s) => s.id === presetPartyId)?.outstandingPayable ?? 0
            : employees.find((e) => e.id === presetPartyId)?.currentPayableBalance ?? 0

    const label =
      resolvedPartyType === 'shopkeeper'
        ? 'Outstanding Balance'
        : resolvedPartyType === 'customer'
          ? 'Customer Due'
          : resolvedPartyType === 'supplier'
            ? 'Payable Due'
            : 'Wage Liability'

    return { name: lockedPartyLabel, balance, label }
  }

  if (selectedPartyType === 'shopkeeper') {
    const sk = shopkeepers.find((s) => s.id === selectedPartyId)
    return sk ? { name: sk.shopName, balance: sk.outstandingBalance, label: 'Outstanding Balance' } : null
  }
  if (selectedPartyType === 'customer') {
    const c = customers.find((cust) => cust.id === selectedPartyId)
    return c ? { name: c.name, balance: c.outstandingBalance, label: 'Customer Due' } : null
  }
  if (selectedPartyType === 'supplier') {
    const s = suppliers.find((sup) => sup.id === selectedPartyId)
    return s ? { name: s.name, balance: s.outstandingPayable, label: 'Payable Due' } : null
  }
  if (selectedPartyType === 'employee') {
    const e = employees.find((emp) => emp.id === selectedPartyId)
    return e ? { name: e.name, balance: e.currentPayableBalance, label: 'Wage Liability' } : null
  }
  return null
}

export function resolvePartyName({
  partyType,
  partyId,
  lockedPartyLabel,
  shopkeepers,
  customers,
  suppliers,
  employees,
}: {
  partyType: PaymentPartyType
  partyId: string
  lockedPartyLabel?: string
  shopkeepers: Shopkeeper[]
  customers: Customer[]
  suppliers: Supplier[]
  employees: Employee[]
}): string {
  if (lockedPartyLabel) return lockedPartyLabel
  if (partyType === 'shopkeeper') {
    return shopkeepers.find((s) => s.id === partyId)?.shopName || 'Shopkeeper'
  }
  if (partyType === 'customer') {
    return customers.find((c) => c.id === partyId)?.name || 'Customer'
  }
  if (partyType === 'supplier') {
    return suppliers.find((s) => s.id === partyId)?.name || 'Supplier'
  }
  if (partyType === 'employee') {
    return employees.find((e) => e.id === partyId)?.name || 'Employee'
  }
  return 'Party'
}
