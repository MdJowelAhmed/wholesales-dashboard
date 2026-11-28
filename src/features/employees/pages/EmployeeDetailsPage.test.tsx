import { describe, it, expect, beforeEach } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import { renderWithProviders } from '@/test/helpers/test-utils'
import { EmployeeDetailsPage } from './EmployeeDetailsPage'
import { mockStorage } from '@/mocks/storage/localStorageAdapter'
import { Route, Routes } from 'react-router-dom'

describe('EmployeeDetailsPage', () => {
  beforeEach(() => {
    mockStorage.resetDatabase()
  })

  const renderComponent = (employeeId = 'emp-002') => {
    return renderWithProviders(
      <Routes>
        <Route path="/employees/:id" element={<EmployeeDetailsPage />} />
      </Routes>,
      { initialEntries: [`/employees/${employeeId}`] }
    )
  }

  it('renders employee profile, top calculation KPI cards, and work history tab by default', async () => {
    renderComponent('emp-002')

    // Profile header
    expect(await screen.findByText(/Sultana Begum/i)).toBeInTheDocument()
    expect(screen.getByText(/EMP-OPR-04/i)).toBeInTheDocument()

    // Top calculation KPIs
    expect(screen.getByText(/^Total Earned Wages$/i)).toBeInTheDocument()
    expect(screen.getByText(/^Total Payments$/i)).toBeInTheDocument()
    expect(screen.getByText(/^Current Balance$/i)).toBeInTheDocument()

    // Default Work History Tab
    expect(screen.getByText(/Work History/i)).toBeInTheDocument()
    expect(screen.getByText(/Log Daily Work/i)).toBeInTheDocument()

    // Table headers & footer
    expect(screen.getByText(/^Date$/i)).toBeInTheDocument()
    expect(screen.getByText(/Good Pieces/i)).toBeInTheDocument()
    expect(screen.getByText(/^Total Earned$/i)).toBeInTheDocument()
    expect(screen.getByText(/Period Total/i)).toBeInTheDocument()
  })

  it('switches between Work History and Payment History tabs', async () => {
    renderComponent('emp-002')

    expect(await screen.findByText(/Work History/i)).toBeInTheDocument()

    // Click on Payment History tab
    const paymentTabButton = screen.getByText(/Payment History/i)
    fireEvent.click(paymentTabButton)

    // Verification of Payment History view
    expect(await screen.findByText(/Wage Settlement Balance Breakdown/i)).toBeInTheDocument()
    expect(screen.getByText(/Total Earned:/i)).toBeInTheDocument()
    expect(screen.getByText(/Total Taken:/i)).toBeInTheDocument()
    expect(screen.getByText(/Remaining Balance:/i)).toBeInTheDocument()
    expect(screen.getByText(/Voucher \/ Description/i)).toBeInTheDocument()
    expect(screen.getByText(/Amount Taken/i)).toBeInTheDocument()
  })

  it('opens Log Daily Work, Issue Advance, and Disburse Payment dialogs on button clicks', async () => {
    renderComponent('emp-002')

    expect(await screen.findByText(/Sultana Begum/i)).toBeInTheDocument()

    // Open Log Daily Work
    const logWorkBtn = screen.getByText(/Log Daily Work/i)
    fireEvent.click(logWorkBtn)
    expect(await screen.findByRole('heading', { name: /Log Daily Work/i })).toBeInTheDocument()
    expect(screen.getByText(/This Entry Total:/i)).toBeInTheDocument()

    // Close dialog
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }))

    // Switch to Payment History tab for advance and payment actions
    const paymentTabButton = screen.getByText(/Payment History/i)
    fireEvent.click(paymentTabButton)

    // Open Issue Advance
    const advanceBtn = screen.getByText(/Issue Advance/i)
    fireEvent.click(advanceBtn)
    expect(await screen.findByText(/Issue Cash Advance/i)).toBeInTheDocument()

    // Close advance dialog
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }))

    // Open Disburse Payment
    const paymentBtn = screen.getByText(/Disburse Payment/i)
    fireEvent.click(paymentBtn)
    expect(await screen.findByText(/Disburse Wages \/ Salary/i)).toBeInTheDocument()
  })
})
