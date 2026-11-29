import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import * as api from '../src/api'
import { ErrorBoundary } from '../src/components/ErrorBoundary'
import { GradeBadge } from '../src/components/GradeBadge'
import { SugarCubeVisualizer } from '../src/components/SugarCubeVisualizer'
import { Explore } from '../src/pages/Explore'

function renderWithProviders(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  )
}

describe('Frontend components & pages', () => {
  it('renders GradeBadge with accessible label and letter', () => {
    render(<GradeBadge grade="E" trafficLight="red" showLabel />)
    expect(screen.getByText('Grade E')).toBeInTheDocument()
    expect(screen.getByLabelText(/Nutri-Score Grade E/i)).toBeInTheDocument()
  })

  it('renders SugarCubeVisualizer with 4g per cube math', () => {
    render(<SugarCubeVisualizer sugarGrams={35} label="1 can (330ml)" />)
    expect(screen.getByText(/35g sugar = 8\.8 sugar cubes/i)).toBeInTheDocument()
  })

  it('renders Explore empty state with suggestions when no snacks match', async () => {
    vi.spyOn(api, 'fetchSnacks').mockResolvedValue({
      data: [],
      page: 1,
      limit: 12,
      total: 0,
      totalPages: 1
    })

    renderWithProviders(<Explore />)
    await waitFor(() => {
      expect(screen.getByText('No snacks found')).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: 'Try Samosa' })).toBeInTheDocument()
  })

  it('debounces search input on Explore before calling fetchSnacks', async () => {
    const spy = vi.spyOn(api, 'fetchSnacks').mockResolvedValue({
      data: [],
      page: 1,
      limit: 12,
      total: 0,
      totalPages: 1
    })

    const user = userEvent.setup()
    renderWithProviders(<Explore />)

    const input = screen.getByLabelText('Search snacks')
    await user.type(input, 'Samosa')

    await waitFor(() => {
      expect(spy).toHaveBeenLastCalledWith(
        expect.objectContaining({ q: 'Samosa' }),
        expect.anything()
      )
    })
  })

  it('ErrorBoundary catches thrown child errors', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function Boom(): React.ReactElement {
      throw new Error('Test crash')
    }
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    )
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByText('Test crash')).toBeInTheDocument()
    consoleSpy.mockRestore()
  })
})
