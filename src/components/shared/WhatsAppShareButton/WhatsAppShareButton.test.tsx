import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/helpers/test-utils'
import { WhatsAppShareButton } from './WhatsAppShareButton'

describe('WhatsAppShareButton', () => {
  const openSpy = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('open', openSpy)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    openSpy.mockReset()
  })

  it('launches WhatsApp directly in 1 click when a valid phone number is provided', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <WhatsAppShareButton
        phone="+880 1715-998877"
        message="Invoice INV-101 Total: ৳ 5,000.00"
        recipientName="Maya Garments"
        label="Send WhatsApp"
      />
    )

    await user.click(screen.getByRole('button', { name: /Send WhatsApp/i }))

    expect(openSpy).toHaveBeenCalledTimes(1)
    expect(openSpy).toHaveBeenCalledWith(
      'https://wa.me/8801715998877?text=Invoice%20INV-101%20Total%3A%20%E0%A7%B3%205%2C000.00',
      '_blank',
      'noopener,noreferrer'
    )
  })

  it('opens preview dialog when phone is missing so user can enter number or copy text', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <WhatsAppShareButton
        phone=""
        message="Due reminder message"
        recipientName="Walk-in Buyer"
        dialogTitle="Share Due Reminder"
        label="Remind Due"
      />
    )

    await user.click(screen.getByRole('button', { name: /Remind Due/i }))

    expect(openSpy).not.toHaveBeenCalled()
    expect(await screen.findByText(/Share Due Reminder/i)).toBeInTheDocument()

    const phoneInput = screen.getByLabelText(/Recipient WhatsApp Number/i)
    await user.type(phoneInput, '01817223344')

    await user.click(screen.getByRole('button', { name: /Open WhatsApp/i }))
    expect(openSpy).toHaveBeenCalledWith(
      'https://wa.me/8801817223344?text=Due%20reminder%20message',
      '_blank',
      'noopener,noreferrer'
    )
  })

  it('opens preview dialog when mode is set to preview even if phone exists', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <WhatsAppShareButton
        phone="+880 1711-223344"
        message="Challan #12"
        mode="preview"
        label="Preview & Share"
      />
    )

    await user.click(screen.getByRole('button', { name: /Preview & Share/i }))
    expect(openSpy).not.toHaveBeenCalled()
    expect(await screen.findByDisplayValue('+880 1711-223344')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Challan #12')).toBeInTheDocument()
  })
})
