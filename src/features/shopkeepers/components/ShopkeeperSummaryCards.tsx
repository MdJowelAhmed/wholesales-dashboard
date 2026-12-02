import React from 'react'
import { DollarSign, Truck, RotateCcw, Package } from 'lucide-react'
import { SummaryCard } from '@/components/shared/SummaryCard/SummaryCard'
import { formatBDT } from '@/lib/calculations/financialCalculations'
import { Shopkeeper } from '@/types/shopkeepers'

interface ShopkeeperSummaryCardsProps {
  shopkeeper: Shopkeeper
}

export function ShopkeeperSummaryCards({
  shopkeeper,
}: ShopkeeperSummaryCardsProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <SummaryCard
        title="Outstanding Balance"
        value={formatBDT(shopkeeper.outstandingBalance)}
        subtitle="Net receivable balance"
        icon={DollarSign}
      />
      <SummaryCard
        title="Total Dispatched"
        value={formatBDT(shopkeeper.totalDeliveredValue)}
        subtitle="Gross delivery value"
        icon={Truck}
      />
      <SummaryCard
        title="Payments Received"
        value={formatBDT(shopkeeper.totalPaymentsReceived)}
        subtitle="Cash & bank settlements"
        icon={DollarSign}
      />
      <SummaryCard
        title="Return Adjustments"
        value={formatBDT(shopkeeper.totalReturnAdjustments)}
        subtitle="Credit given for returns"
        icon={RotateCcw}
      />
      <SummaryCard
        title="Consignment Stock"
        value={`${shopkeeper.consignmentPiecesHeld} pcs`}
        subtitle="Held pieces awaiting sale"
        icon={Package}
      />
    </div>
  )
}
