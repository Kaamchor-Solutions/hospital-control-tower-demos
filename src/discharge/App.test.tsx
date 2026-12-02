import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

const gotoCase = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('button', { name: /case clearance/i }))
}

// Drives the manual golden path from the queue to a completed discharge.
const runManualDischarge = async (user: ReturnType<typeof userEvent.setup>) => {
  await gotoCase(user)
  await user.click(screen.getByRole('button', { name: /start ai clearance/i }))
  await user.click(screen.getByRole('button', { name: /fix & notify billing/i }))
  await user.click(screen.getByRole('button', { name: /sign off & release bill/i }))
  await user.click(screen.getByRole('button', { name: /open patient phone/i }))
  await user.click(screen.getByRole('button', { name: /pay .* with upi/i }))
}

describe('Discharge Command Center', () => {
  it('renders the queue and switches across the five lenses', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('heading', { name: /discharge command center/i })).toBeInTheDocument()
    expect(screen.getByText(/synthetic demo data/i)).toBeInTheDocument()

    await gotoCase(user)
    expect(screen.getByRole('heading', { name: /total knee replacement/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^ai orchestration/i }))
    expect(screen.getByRole('heading', { name: /six agents, working in parallel/i })).toBeInTheDocument()
    expect(screen.getByText(/no live systems · simulation/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /impact & pilot/i }))
    expect(screen.getByRole('heading', { name: /reveal lands once the discharge completes/i })).toBeInTheDocument()
  })

  it('lists the six clearance lanes with accountable people', async () => {
    const user = userEvent.setup()
    render(<App />)
    await gotoCase(user)

    for (const lane of ['Procedure department', 'Counselling & billing', 'Pharmacy', 'Discharge summary', 'Post-treatment care', 'Insurance / TPA']) {
      expect(screen.getByText(lane)).toBeInTheDocument()
    }
    expect(screen.getByText(/Sister Mary Toppo · Ward nursing · via Care Plan Agent/)).toBeInTheDocument()
  })

  it('holds the insurance lane until the billing discrepancy is fixed (AE3)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await gotoCase(user)
    await user.click(screen.getByRole('button', { name: /start ai clearance/i }))

    // Discrepancy is surfaced; the doctor gate has not appeared yet.
    expect(screen.getByText(/billing discrepancy caught before the TPA saw it/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /sign off & release bill/i })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /fix & notify billing/i }))
    expect(screen.getByRole('heading', { name: /approve the discharge packet/i })).toBeInTheDocument()
    // The corrected-billing evidence shows in both the TPA track and the receipt trail.
    expect(screen.getAllByText(/duplicate charge removed/i).length).toBeGreaterThan(0)
  })

  it('loops the doctor query once then escalates to a person (AE5)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await gotoCase(user)
    await user.click(screen.getByRole('button', { name: /start ai clearance/i }))
    await user.click(screen.getByRole('button', { name: /fix & notify billing/i }))

    await user.click(screen.getByRole('button', { name: /return with query/i }))
    expect(screen.getByRole('heading', { name: /revised — please re-review/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /return with query/i }))
    expect(screen.getByRole('heading', { name: /escalated to a person/i })).toBeInTheDocument()
    // Appears in the gate card and the receipt trail.
    expect(screen.getAllByText(/automated loop stopped by design/i).length).toBeGreaterThan(0)
  })

  it('keeps the patient phone in preparing state before sign-off (AE1)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await gotoCase(user)
    await user.click(screen.getByRole('button', { name: /start ai clearance/i }))
    await user.click(screen.getByRole('button', { name: /fix & notify billing/i }))

    await user.click(screen.getByRole('button', { name: /patient phone/i }))
    expect(screen.getByText(/your discharge is being prepared/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /pay .* with upi/i })).not.toBeInTheDocument()
  })

  it('completes discharge: pay reveals the gate pass and impact (AE2, AE6)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await runManualDischarge(user)

    expect(screen.getByRole('heading', { name: /digital gate pass/i })).toBeInTheDocument()
    expect(screen.getByText(/bed released/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /impact & pilot/i }))
    expect(screen.getByRole('heading', { name: /hours become minutes/i })).toBeInTheDocument()
    expect(screen.getByText(/IRDAI/i)).toBeInTheDocument()
  })

  it('runs and resets the guided demo (AE4, AE7)', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /start guided demo/i }))
    expect(screen.getByText(/1 \/ 7/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^next/i }))
    expect(screen.getByText(/2 \/ 7/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /exit/i }))
    expect(screen.getByRole('button', { name: /start guided demo/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /discharge command center/i })).toBeInTheDocument()
  })
})
