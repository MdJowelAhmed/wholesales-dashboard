import React from 'react'
import {
  Keyboard,
  ShoppingBag,
  CreditCard,
  Truck,
  Scissors,
  Search,
  HelpCircle,
  X,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

interface ShortcutItem {
  keys: string[]
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}

const ACTION_SHORTCUTS: ShortcutItem[] = [
  {
    keys: ['Alt', 'N'],
    label: 'New Sales Invoice',
    description: 'Create wholesale or retail sales invoice',
    icon: ShoppingBag,
  },
  {
    keys: ['Alt', 'P'],
    label: 'Record Payment',
    description: 'Record inflow or outflow transaction payment',
    icon: CreditCard,
  },
  {
    keys: ['Alt', 'D'],
    label: 'Dispatch Delivery',
    description: 'Create and dispatch wholesale goods delivery',
    icon: Truck,
  },
  {
    keys: ['Alt', 'W'],
    label: 'Log Worker Output',
    description: 'Record daily piece/dozen production work',
    icon: Scissors,
  },
]

const NAVIGATION_SHORTCUTS: ShortcutItem[] = [
  {
    keys: ['Ctrl', 'K'],
    label: 'Global Search',
    description: 'Quick search products, shops, and orders',
    icon: Search,
  },
  {
    keys: ['?'],
    label: 'Keyboard Shortcuts',
    description: 'Open this quick reference guide',
    icon: HelpCircle,
  },
  {
    keys: ['Esc'],
    label: 'Close Modal',
    description: 'Dismiss any open dialog or modal',
    icon: X,
  },
]

interface KeyboardShortcutsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function KeyboardShortcutsDialog({
  open,
  onOpenChange,
}: KeyboardShortcutsDialogProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden bg-card text-card-foreground border-border">
        <DialogHeader className="p-4 border-b border-border bg-muted/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                <Keyboard className="h-4 w-4" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold">
                  Keyboard Shortcuts
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Fast keyboard workflow for high-volume wholesale operations
                </DialogDescription>
              </div>
            </div>
            <Badge variant="outline" className="text-[10px] font-mono border-primary/30 text-primary">
              Active Everywhere
            </Badge>
          </div>
        </DialogHeader>

        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Quick Action Shortcuts */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Quick Actions (Work from Any Page)
            </h4>
            <div className="space-y-1.5">
              {ACTION_SHORTCUTS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between p-2 rounded-md hover:bg-muted/40 border border-transparent hover:border-border transition-colors text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-6 w-6 rounded bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <span className="font-semibold text-foreground block">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {item.description}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 font-mono">
                      {item.keys.map((k) => (
                        <kbd
                          key={k}
                          className="px-2 py-0.5 bg-muted text-foreground border border-border rounded text-[11px] font-semibold shadow-xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Navigation & Utility Shortcuts */}
          <div className="border-t border-border pt-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Navigation & Utility
            </h4>
            <div className="space-y-1.5">
              {NAVIGATION_SHORTCUTS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between p-2 rounded-md hover:bg-muted/40 border border-transparent hover:border-border transition-colors text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-6 w-6 rounded bg-secondary text-secondary-foreground flex items-center justify-center flex-shrink-0">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <span className="font-semibold text-foreground block">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {item.description}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 font-mono">
                      {item.keys.map((k) => (
                        <kbd
                          key={k}
                          className="px-2 py-0.5 bg-muted text-foreground border border-border rounded text-[11px] font-semibold shadow-xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
