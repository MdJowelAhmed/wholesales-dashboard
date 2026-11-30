import React, { useState, useEffect, useCallback } from 'react'
import { productsRepository } from '@/mocks/repositories/productsRepository'
import { salesRepository } from '@/mocks/repositories/salesRepository'
import { shopkeepersRepository } from '@/mocks/repositories/shopkeepersRepository'
import { productionRepository } from '@/mocks/repositories/productionRepository'
import { employeesRepository } from '@/mocks/repositories/employeesRepository'
import type { Product } from '@/types/products'
import type { Customer } from '@/types/sales'
import type { Shopkeeper } from '@/types/shopkeepers'
import type { ProductionOrder } from '@/types/production'
import type { Employee } from '@/types/employees'
import { CreateSaleInvoiceDialog } from '@/features/sales/components/CreateSaleInvoiceDialog'
import { RecordUnifiedPaymentDialog } from '@/features/payments/components/RecordUnifiedPaymentDialog'
import { DispatchDeliveryDialog } from '@/features/deliveries/components/DispatchDeliveryDialog'
import { LogProductionOutputDialog } from '@/features/production/components/LogProductionOutputDialog'
import { KeyboardShortcutsDialog } from './KeyboardShortcutsDialog'

export interface GlobalShortcutsManagerProps {
  shortcutsHelpOpen: boolean
  onShortcutsHelpChange: (open: boolean) => void
}

export function GlobalShortcutsManager({
  shortcutsHelpOpen,
  onShortcutsHelpChange,
}: GlobalShortcutsManagerProps): React.JSX.Element {
  const [invoiceOpen, setInvoiceOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [deliveryOpen, setDeliveryOpen] = useState(false)
  const [workerWorkOpen, setWorkerWorkOpen] = useState(false)

  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [shopkeepers, setShopkeepers] = useState<Shopkeeper[]>([])
  const [orders, setOrders] = useState<ProductionOrder[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])

  const loadData = useCallback(async () => {
    try {
      const [pList, cList, skList, oList, eList] = await Promise.all([
        productsRepository.listProducts(),
        salesRepository.listCustomers(),
        shopkeepersRepository.listShopkeepers(),
        productionRepository.listOrders(),
        employeesRepository.listEmployees(),
      ])
      setProducts(pList)
      setCustomers(cList)
      setShopkeepers(skList)
      setOrders(oList)
      setEmployees(eList)
    } catch (err) {
      console.error('Failed to preload entities for global shortcuts', err)
    }
  }, [])

  // Preload data on mount
  useEffect(() => {
    loadData()
  }, [loadData])

  // Register Global Keydown Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          (target.tagName === 'SELECT' && !e.altKey))

      // Alt + N: New Sales Invoice
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault()
        loadData()
        setPaymentOpen(false)
        setDeliveryOpen(false)
        setWorkerWorkOpen(false)
        setInvoiceOpen(true)
        return
      }

      // Alt + P: Record Payment
      if (e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault()
        setInvoiceOpen(false)
        setDeliveryOpen(false)
        setWorkerWorkOpen(false)
        setPaymentOpen(true)
        return
      }

      // Alt + D: Dispatch Wholesale Delivery
      if (e.altKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault()
        loadData()
        setInvoiceOpen(false)
        setPaymentOpen(false)
        setWorkerWorkOpen(false)
        setDeliveryOpen(true)
        return
      }

      // Alt + W: Log Worker Daily Output / Work
      if (e.altKey && (e.key === 'w' || e.key === 'W')) {
        e.preventDefault()
        loadData()
        setInvoiceOpen(false)
        setPaymentOpen(false)
        setDeliveryOpen(false)
        setWorkerWorkOpen(true)
        return
      }

      // '?' key: Open Keyboard Shortcuts Guide (when not editing an input)
      if (e.key === '?' && !e.ctrlKey && !e.altKey && !e.metaKey && !isEditing) {
        e.preventDefault()
        onShortcutsHelpChange(!shortcutsHelpOpen)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shortcutsHelpOpen, onShortcutsHelpChange, loadData])

  return (
    <>
      {/* Keyboard Shortcuts Reference Modal */}
      <KeyboardShortcutsDialog
        open={shortcutsHelpOpen}
        onOpenChange={onShortcutsHelpChange}
      />

      {/* Alt + N: Create Sales Invoice */}
      <CreateSaleInvoiceDialog
        open={invoiceOpen}
        onOpenChange={setInvoiceOpen}
        products={products}
        customers={customers}
        shopkeepers={shopkeepers}
        onSuccess={() => {
          loadData()
        }}
      />

      {/* Alt + P: Record Transaction Payment */}
      <RecordUnifiedPaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        onSuccess={() => {
          loadData()
        }}
      />

      {/* Alt + D: Dispatch Wholesale Delivery */}
      <DispatchDeliveryDialog
        open={deliveryOpen}
        onOpenChange={setDeliveryOpen}
        shopkeepers={shopkeepers}
        onSuccess={() => {
          loadData()
        }}
      />

      {/* Alt + W: Log Worker Daily Work */}
      <LogProductionOutputDialog
        open={workerWorkOpen}
        onOpenChange={setWorkerWorkOpen}
        orders={orders}
        products={products}
        employees={employees}
        onSuccess={() => {
          loadData()
        }}
      />
    </>
  )
}
