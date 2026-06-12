import { render, screen } from '@testing-library/react'
import App from '../App'
import { vi } from 'vitest'

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    session: { user: { id: 'test' } },
    loading: false,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}))

test('renders Home dashboard when authenticated', () => {
  render(<App />)
  expect(screen.getByText('Start Session')).toBeInTheDocument()
})

test('renders bottom nav with all tabs', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: /learn/i })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /log/i })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /progress/i })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /settings/i })).toBeInTheDocument()
})
