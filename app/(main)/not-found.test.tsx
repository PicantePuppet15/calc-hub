import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

import NotFound from './not-found'

describe('NotFound page', () => {
  it('renders 404 text', () => {
    render(<NotFound />)
    expect(screen.getByText('404')).toBeDefined()
    expect(screen.getByText(/calculator not found/i)).toBeDefined()
  })

  it('has a link to home', () => {
    render(<NotFound />)
    const homeLink = screen.getByText('Go Home')
    expect(homeLink.closest('a')).toBeDefined()
    expect(homeLink.closest('a')!.getAttribute('href')).toBe('/')
  })

  it('shows popular calculator links', () => {
    render(<NotFound />)
    expect(screen.getByText('Percentage')).toBeDefined()
    expect(screen.getByText('BMI')).toBeDefined()
    expect(screen.getByText('Mortgage')).toBeDefined()
    expect(screen.getByText('Tip')).toBeDefined()
    expect(screen.getByText('Age')).toBeDefined()
  })
})
