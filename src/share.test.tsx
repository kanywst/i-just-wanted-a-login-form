import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'
import { shareCards } from './share'

const ogImages = Object.keys(import.meta.glob('../public/og/*.png'))

describe('share cards', () => {
  it('each id lands on a section of the page', () => {
    const { container } = render(<App />)
    for (const c of shareCards) {
      expect(container.querySelector(`section#${c.id}`), c.id).not.toBeNull()
    }
  })

  it('each id has its og image committed', () => {
    for (const c of shareCards) {
      expect(ogImages, c.id).toContain(`../public/og/${c.id}.png`)
    }
  })

  it('the footer links to every share page', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Link to a part' })
    const hrefs = [...nav.querySelectorAll('a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(shareCards.map((c) => `s/${c.id}/`))
  })

  it('survives a malformed hash on load', () => {
    window.location.hash = '#%'
    expect(() => render(<App />)).not.toThrow()
    window.location.hash = ''
  })
})
