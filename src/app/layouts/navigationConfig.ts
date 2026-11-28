import React from 'react'
import {
  LayoutDashboard,
  Shirt,
  Layers,
  Truck,
  Factory,
  Package,
  Users,
  Store,
  UserCheck,
  ShoppingBag,
  RotateCcw,
  CreditCard,
  Banknote,
  Receipt,
  BarChart3,
  Settings,
  Sparkles,
  Sliders,
} from 'lucide-react'

export interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

export interface NavSection {
  title: string
  subtitle?: string
  items: NavItem[]
}

export const navSections: NavSection[] = [
  {
    title: 'Products & Sales',
    subtitle: 'Wholesale, Invoices & Orders',
    items: [
      { name: 'Overview', href: '/', icon: LayoutDashboard },
      { name: 'Products', href: '/products', icon: Shirt },
      { name: 'Variants', href: '/variants', icon: Sliders },
      { name: 'Finished Inventory', href: '/inventory', icon: Package },
      { name: 'Sales & Invoicing', href: '/sales', icon: ShoppingBag },
      { name: 'Wholesale Deliveries', href: '/deliveries', icon: Truck },
      { name: 'Wholesale Shopkeepers', href: '/shopkeepers', icon: Store },
      { name: 'Retail Customers', href: '/customers', icon: UserCheck },
      { name: 'Returns & Credit', href: '/returns', icon: RotateCcw },
    ],
  },
  {
    title: 'Workforce & Production',
    subtitle: 'Workers, Production & Payroll',
    items: [
      { name: 'Workers & Staff', href: '/employees', icon: Users },
      { name: 'Production Orders', href: '/production', icon: Factory },
      { name: 'Worker Payroll', href: '/payroll', icon: Banknote },
    ],
  },
  {
    title: 'Raw Materials & Sourcing',
    subtitle: 'Raw Materials & Supplies',
    items: [
      { name: 'Raw Materials', href: '/raw-materials', icon: Layers },
      { name: 'Suppliers', href: '/suppliers', icon: Truck },
      { name: 'Factory Expenses', href: '/expenses', icon: Receipt },
    ],
  },
  {
    title: 'Finance & Administration',
    subtitle: 'Ledger, Reports & Settings',
    items: [
      { name: 'Payments & Ledger', href: '/payments', icon: CreditCard },
      { name: 'Executive Reports', href: '/reports', icon: BarChart3 },
      { name: 'SaaS Subscription', href: '/subscription', icon: Sparkles, badge: 'Active' },
      { name: 'System Settings', href: '/settings', icon: Settings },
    ],
  },
]

export const allNavItems = navSections.flatMap((s) => s.items)
