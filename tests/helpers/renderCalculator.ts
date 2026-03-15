import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import React, { type ReactElement } from 'react'

// Mock next/navigation
const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
}

const mockSearchParams = new URLSearchParams()

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => '/',
  useSearchParams: () => mockSearchParams,
  useParams: () => ({}),
}))

// Mock next/link as a simple <a> tag
vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) =>
    React.createElement('a', { href, ...props }, children),
}))

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  const user = userEvent.setup()
  const result = render(ui, { ...options })
  return { user, ...result }
}

export function renderWithSearchParams(
  ui: ReactElement,
  params: Record<string, string>,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  const searchParams = new URLSearchParams(params)

  // Re-mock useSearchParams for this render
  const navigation = require('next/navigation')
  const originalUseSearchParams = navigation.useSearchParams
  navigation.useSearchParams = () => searchParams

  const user = userEvent.setup()
  const result = render(ui, { ...options })

  // Restore after render
  navigation.useSearchParams = originalUseSearchParams

  return { user, searchParams, ...result }
}

export { mockRouter, mockSearchParams }
