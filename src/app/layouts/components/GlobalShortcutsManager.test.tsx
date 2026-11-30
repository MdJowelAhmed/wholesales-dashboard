import React, { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent, waitFor } from '@testing-library/react'
import { renderWithProviders } from '@/test/helpers/test-utils'
import { GlobalShortcutsManager } from './GlobalShortcutsManager'

function TestShortcutsHost(): React.JSX.Element {
  const [helpOpen, setHelpOpen] = useState(false)
  return (
    <div>
      <input data-testid="dummy-input" placeholder="Type something" />
      <GlobalShortcutsManager
        shortcutsHelpOpen={helpOpen}
        onShortcutsHelpChange={setHelpOpen}
      />
    </div>
  )
}

describe('GlobalShortcutsManager', () => {
  it('opens Create Sales Invoice dialog when Alt + N is pressed', async () => {
    renderWithProviders(<TestShortcutsHost />)

    fireEvent.keyDown(window, { key: 'n', altKey: true })

    expect(
      await screen.findByText(/^Create Sales Invoice$/i)
    ).toBeInTheDocument()

    // Close dialog
    const cancelBtn = screen.getByRole('button', { name: /Cancel/i })
    fireEvent.click(cancelBtn)
  })

  it('opens Record Payment dialog when Alt + P is pressed', async () => {
    renderWithProviders(<TestShortcutsHost />)

    fireEvent.keyDown(window, { key: 'p', altKey: true })

    expect(
      await screen.findByText(/^Record Transaction Payment$/i)
    ).toBeInTheDocument()

    const cancelBtn = screen.getByRole('button', { name: /Cancel/i })
    fireEvent.click(cancelBtn)
  })

  it('opens Dispatch Delivery dialog when Alt + D is pressed', async () => {
    renderWithProviders(<TestShortcutsHost />)

    fireEvent.keyDown(window, { key: 'd', altKey: true })

    expect(
      await screen.findByText(/Dispatch Wholesale Delivery \(Challan\)/i)
    ).toBeInTheDocument()

    const cancelBtn = screen.getByRole('button', { name: /Cancel/i })
    fireEvent.click(cancelBtn)
  })

  it('opens Log Worker Output dialog when Alt + W is pressed', async () => {
    renderWithProviders(<TestShortcutsHost />)

    fireEvent.keyDown(window, { key: 'w', altKey: true })

    expect(
      await screen.findByText(/^Log Daily Output & Tailor Wages$/i)
    ).toBeInTheDocument()

    const cancelBtn = screen.getByRole('button', { name: /Cancel/i })
    fireEvent.click(cancelBtn)
  })

  it('opens Keyboard Shortcuts guide when ? is pressed outside input fields', async () => {
    renderWithProviders(<TestShortcutsHost />)

    fireEvent.keyDown(window, { key: '?' })

    expect(
      await screen.findByText(/Fast keyboard workflow for high-volume wholesale operations/i)
    ).toBeInTheDocument()
    expect(screen.getByText('New Sales Invoice')).toBeInTheDocument()
    expect(screen.getByText('Dispatch Delivery')).toBeInTheDocument()
  })

  it('does NOT open Keyboard Shortcuts when ? is pressed inside an input element', async () => {
    renderWithProviders(<TestShortcutsHost />)

    const input = screen.getByTestId('dummy-input')
    input.focus()

    fireEvent.keyDown(input, { key: '?' })

    expect(
      screen.queryByText(/Fast keyboard workflow for high-volume wholesale operations/i)
    ).not.toBeInTheDocument()
  })
})
