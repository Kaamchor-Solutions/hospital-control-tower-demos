import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import OutreachApp from './OutreachApp'

describe('SwasthyaMitra Collaborative Intelligence', () => {
  it('opens on a synthetic leadership cockpit with an evidence-to-action trace', () => {
    render(<OutreachApp />)
    expect(screen.getByRole('heading', { name: /collaborative intelligence/i })).toBeInTheDocument()
    expect(screen.getByText('Possible cluster')).toBeInTheDocument()
    expect(screen.getByText(/not an outbreak declaration/i)).toBeInTheDocument()
    expect(screen.getByText(/targeted fever assessment/i)).toBeInTheDocument()
    expect(screen.getAllByText(/synthetic|illustrative/i).length).toBeGreaterThan(2)
    expect(screen.queryByText(/SM-0207-community-report/)).not.toBeInTheDocument()
  })

  it('preserves queued evidence and never calls it guidance', async () => {
    const user = userEvent.setup()
    render(<OutreachApp />)
    await user.click(screen.getAllByRole('button', { name: /^field preview$/i })[0])
    await user.click(screen.getByRole('button', { name: /capture offline/i }))
    expect(screen.getAllByText(/waiting to upload/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/no guidance has been generated/i)).toBeInTheDocument()
  })

  it('requires doctor review and retains the original language evidence', async () => {
    const user = userEvent.setup()
    render(<OutreachApp />)
    await user.click(screen.getAllByRole('button', { name: /^doctor review$/i })[0])
    expect(screen.getByText(/58% confidence/i)).toBeInTheDocument()
    expect(screen.getByText(/automatic guidance paused/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /correct & verify/i }))
    expect(screen.getByText(/verified interpretation/i)).toBeInTheDocument()
    expect(screen.getByText(/original model transcript retained/i)).toBeInTheDocument()
  })

  it('shows only a non-actionable placeholder for an eligible simple case', async () => {
    const user = userEvent.setup()
    render(<OutreachApp />)
    await user.click(screen.getAllByRole('button', { name: /^doctor review$/i })[0])
    await user.click(screen.getByRole('button', { name: /preview eligible simple case/i }))
    expect(screen.getByText(/eligibility checks satisfied/i)).toBeInTheDocument()
    expect(screen.getByText(/no diagnosis, medication, dosage/i)).toBeInTheDocument()
  })

  it('keeps a blocked referral owned and recoverable', async () => {
    const user = userEvent.setup()
    render(<OutreachApp />)
    await user.click(screen.getAllByRole('button', { name: /^referral operations$/i })[0])
    await user.click(screen.getByRole('button', { name: /simulate capacity block/i }))
    expect(screen.getByText(/Mina Deka/)).toBeInTheDocument()
    expect(screen.getAllByText(/offer alternate hospital facility/i).length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: /recover with alternate facility/i }))
    expect(screen.getByText(/alternate facility accepted/i)).toBeInTheDocument()
  })
})
