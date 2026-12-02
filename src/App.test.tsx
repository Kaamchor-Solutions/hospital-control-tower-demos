import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('Consent Control Tower', () => {
  it('opens the high-risk case from the executive queue', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('heading', { name: /consent control tower/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /review case/i }))
    expect(screen.getByRole('heading', { name: /neurosurgery consent journey/i })).toBeInTheDocument()
  })
})
