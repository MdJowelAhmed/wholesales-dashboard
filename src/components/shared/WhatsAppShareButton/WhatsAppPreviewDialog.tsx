import React, { useEffect, useState } from 'react'
import { Check, Copy, ExternalLink, MessageCircle, Phone } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { buildWhatsAppUrl, formatWhatsAppPhone } from '@/lib/utils/whatsappShare'

interface WhatsAppPreviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialPhone?: string | null
  initialMessage: string
  recipientName?: string
  title?: string
}

export function WhatsAppPreviewDialog({
  open,
  onOpenChange,
  initialPhone,
  initialMessage,
  recipientName,
  title = 'Send via WhatsApp',
}: WhatsAppPreviewDialogProps): React.JSX.Element {
  const [phone, setPhone] = useState(initialPhone ?? '')
  const [message, setMessage] = useState(initialMessage)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (open) {
      setPhone(initialPhone ?? '')
      setMessage(initialMessage)
      setCopied(false)
    }
  }, [open, initialPhone, initialMessage])

  const normalizedPhone = formatWhatsAppPhone(phone)

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard?.writeText(message)
      setCopied(true)
      toast.success('WhatsApp message copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy message automatically. Please copy from the box.')
    }
  }

  const handleSendWhatsApp = () => {
    if (!normalizedPhone) {
      toast.error('Please enter a valid 10+ digit phone number (e.g., 01715-998877)')
      return
    }
    const url = buildWhatsAppUrl(normalizedPhone, message)
    window.open(url, '_blank', 'noopener,noreferrer')
    toast.success(`Opening WhatsApp chat with ${recipientName || `+${normalizedPhone}`}`)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-card text-card-foreground border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <MessageCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            {title}
          </DialogTitle>
          <DialogDescription>
            {recipientName
              ? `Review or edit the WhatsApp message for ${recipientName}.`
              : 'Enter recipient phone number and review the formatted WhatsApp message.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-sm">
          <div className="space-y-1.5">
            <label
              htmlFor="whatsapp-recipient-phone"
              className="text-xs font-medium text-foreground flex items-center gap-1.5"
            >
              <Phone className="h-3.5 w-3.5 text-muted-foreground" />
              Recipient WhatsApp Number
            </label>
            <Input
              id="whatsapp-recipient-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
              className="font-mono text-sm"
            />
            <p className="text-[11px] text-muted-foreground">
              {normalizedPhone ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                  Formatted number: +{normalizedPhone}
                </span>
              ) : (
                'Enter a valid Bangladesh (01XXXXXXXXX) or international phone number.'
              )}
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="whatsapp-message-body"
              className="text-xs font-medium text-foreground"
            >
              Message Preview
            </label>
            <Textarea
              id="whatsapp-message-body"
              rows={9}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="font-mono text-xs leading-relaxed"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyMessage}
            className="gap-1.5"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied' : 'Copy Text'}
          </Button>

          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSendWhatsApp}
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open WhatsApp
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
