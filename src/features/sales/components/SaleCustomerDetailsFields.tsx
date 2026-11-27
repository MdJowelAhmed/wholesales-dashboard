import { UseFormRegister, FieldErrors } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { SaleFormData } from './saleInvoiceSchema'

interface SaleCustomerDetailsFieldsProps {
  register: UseFormRegister<SaleFormData>
  errors: FieldErrors<SaleFormData>
}

export function SaleCustomerDetailsFields({
  register,
  errors,
}: SaleCustomerDetailsFieldsProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="space-y-1">
        <label className="text-xs font-semibold text-foreground">Customer / Shop Name *</label>
        <Input placeholder="Client name" {...register('customerName')} />
        {errors.customerName && (
          <p className="text-[11px] text-destructive">{errors.customerName.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-xs font-semibold text-foreground">Phone Number</label>
        <Input placeholder="+880 1..." {...register('customerPhone')} />
      </div>

      <div className="space-y-1">
        <label className="text-xs font-semibold text-foreground">Invoice Date *</label>
        <Input type="date" {...register('date')} />
        {errors.date && (
          <p className="text-[11px] text-destructive">{errors.date.message}</p>
        )}
      </div>
    </div>
  )
}
