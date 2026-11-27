import React from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Truck, Factory, Layers } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function DashboardQuickActionsCard(): React.JSX.Element {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Quick Master Actions</CardTitle>
        <CardDescription>Direct shortcuts to top sales, middle production, and bottom raw materials.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <Button variant="outline" asChild className="h-12 justify-start px-3">
            <Link to="/sales" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-primary" />
              <div className="text-left">
                <div className="font-semibold">New Sale Invoice</div>
                <div className="text-[10px] text-muted-foreground">Top: Wholesale & retail</div>
              </div>
            </Link>
          </Button>
          <Button variant="outline" asChild className="h-12 justify-start px-3">
            <Link to="/deliveries" className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-primary" />
              <div className="text-left">
                <div className="font-semibold">Dispatch Delivery</div>
                <div className="text-[10px] text-muted-foreground">Top: Wholesale challan</div>
              </div>
            </Link>
          </Button>
          <Button variant="outline" asChild className="h-12 justify-start px-3">
            <Link to="/production" className="flex items-center gap-2">
              <Factory className="h-4 w-4 text-primary" />
              <div className="text-left">
                <div className="font-semibold">Log Daily Output</div>
                <div className="text-[10px] text-muted-foreground">Middle: Worker piece log</div>
              </div>
            </Link>
          </Button>
          <Button variant="outline" asChild className="h-12 justify-start px-3">
            <Link to="/raw-materials" className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <div className="text-left">
                <div className="font-semibold">Stock In Fabric</div>
                <div className="text-[10px] text-muted-foreground">Bottom: Raw materials store</div>
              </div>
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
