import React, { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button, ButtonProps } from '@/components/ui/button'
import { buildWhatsAppUrl, formatWhatsAppPhone } from '@/lib/utils/whatsappShare'
import { cn } from '@/lib/utils'
import { WhatsAppPreviewDialog } from './WhatsAppPreviewDialog'

interface WhatsAppShareButtonProps extends Omit<ButtonProps, 'onClick'> {
  phone?: string | null
  message: string
  recipientName?: string
  dialogTitle?: string
  label?: string
  /**
   * 'direct' launches wa.me immediately when a valid phone is available (falls back to dialog if missing).
   * 'preview' always opens the editable preview/copy dialog first.
   */
  mode?: 'direct' | 'preview'
}

export function WhatsAppShareButton({
  phone,
  message,
  recipientName,
  dialogTitle = 'Share on WhatsApp',
  label = 'WhatsApp',
  mode = 'direct',
  variant = 'outline',
  size = 'sm',
  className,
  ...props
}: WhatsAppShareButtonProps): React.JSX.Element {
  const [previewOpen, setPreviewOpen] = useState(false)

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    const normalizedPhone = formatWhatsAppPhone(phone)

    if (mode === 'direct' && normalizedPhone) {
      const url = buildWhatsAppUrl(normalizedPhone, message)
      window.open(url, '_blank', 'noopener,noreferrer')
      toast.success(`Opening WhatsApp for ${recipientName || `+${normalizedPhone}`}`)
      return
    }

    setPreviewOpen(true)
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleClick}
        aria-label={label || dialogTitle}
        title={dialogTitle}
        className={cn(
          'border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/10 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300',
          className
        )}
        {...props}
      >
        <MessageCircle className={cn('h-3.5 w-3.5', label ? 'mr-1.5' : '')} />
        {label}
      </Button>

      <WhatsAppPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        initialPhone={phone}
        initialMessage={message}
        recipientName={recipientName}
        title={dialogTitle}
      />
    </>
  )
}
