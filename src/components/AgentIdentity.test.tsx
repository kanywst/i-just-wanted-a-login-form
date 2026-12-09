import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AgentIdentitySection } from './AgentIdentity'

describe('AgentIdentitySection', () => {
  it('renders the delegation chain as focusable hops with snark tooltips', async () => {
    const user = userEvent.setup()
    render(<AgentIdentitySection />)

    const agent = screen.getByLabelText(/The Agent/)
    await user.hover(agent)
    expect(screen.getByRole('tooltip')).toHaveTextContent(/Holds your token/)
  })

  it('lists every MCP spec revision in order', () => {
    render(<AgentIdentitySection />)
    const table = screen.getByRole('table')
    const rows = within(table).getAllByRole('rowheader').map((r) => r.textContent)
    expect(rows).toEqual(['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25', '2026-07-28'])
    // The joke must not rely on colour alone: every revision with auth says OPTIONAL in text.
    expect(within(table).getAllByText('OPTIONAL')).toHaveLength(4)
  })

  it('tells assistive tech what the arrows between hops mean', () => {
    render(<AgentIdentitySection />)
    expect(screen.getAllByText(/hands your token to/)).toHaveLength(3)
  })

  it('quotes the RFC 8693 nested-actor rule', () => {
    render(<AgentIdentitySection />)
    expect(screen.getByText(/informational only/)).toBeInTheDocument()
  })
})
