import type { JobSummary } from '@devjobs/shared'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { preloadDetailPage } from '../pages/preload'
import { useApplicationsStore } from '../store/applicationsStore'
import { useFavoritesStore } from '../store/favoritesStore'
import { JobCard } from './JobCard'

vi.mock('../pages/preload', () => ({ preloadDetailPage: vi.fn() }))

const JOB: JobSummary = {
  id: 'job-1',
  title: 'Desarrollador Frontend',
  company: 'Acme',
  location: 'Remoto',
  description: 'Construye interfaces con React.',
  data: { technology: ['react', 'typescript'], modality: 'remote', level: 'junior' },
}

function renderCard() {
  render(
    <MemoryRouter>
      <JobCard job={JOB} />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

describe('JobCard', () => {
  beforeEach(() => {
    useFavoritesStore.setState({ favorites: [] })
    useApplicationsStore.setState({ appliedJobIds: [] })
    vi.mocked(preloadDetailPage).mockClear()
  })

  test('muestra la oferta y enlaza a su detalle y filtros desde las etiquetas', () => {
    renderCard()

    expect(screen.getByRole('link', { name: JOB.title })).toHaveAttribute('href', '/job/job-1')
    expect(screen.getByText('Acme | Remoto')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Etiquetas' })).toHaveTextContent('Junior')
    expect(screen.getByRole('link', { name: 'React' })).toHaveAttribute(
      'href',
      '/search?technology=react',
    )
    expect(screen.getByRole('link', { name: 'TypeScript' })).toHaveAttribute(
      'href',
      '/search?technology=typescript',
    )
  })

  test('marca y desmarca la oferta como favorita y lo guarda en el navegador', async () => {
    const user = renderCard()

    await user.click(screen.getByRole('button', { name: 'Agregar a favoritos' }))

    const remove = screen.getByRole('button', { name: 'Quitar de favoritos' })
    expect(remove).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('devjobs-favorites')).toContain('job-1')

    await user.click(remove)

    expect(screen.getByRole('button', { name: 'Agregar a favoritos' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(useFavoritesStore.getState().favorites).toEqual([])
  })

  test('al aplicar, la candidatura no se duplica y se puede retirar', async () => {
    const user = renderCard()

    await user.click(screen.getByRole('button', { name: 'Aplicar' }))

    const applied = screen.getByRole('button', { name: /Aplicado/ })
    useApplicationsStore.getState().apply('job-1')
    expect(useApplicationsStore.getState().appliedJobIds).toEqual(['job-1'])

    await user.click(applied)

    expect(screen.getByRole('button', { name: 'Aplicar' })).toBeVisible()
    expect(useApplicationsStore.getState().appliedJobIds).toEqual([])
  })

  test('precarga la página de detalle al pasar el ratón o al enfocar un enlace', async () => {
    const user = renderCard()

    await user.hover(screen.getByRole('link', { name: 'Ver detalles' }))
    expect(preloadDetailPage).toHaveBeenCalledTimes(1)

    await user.tab()
    expect(screen.getByRole('link', { name: JOB.title })).toHaveFocus()
    expect(preloadDetailPage).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('link', { name: 'Ver detalles' })).toHaveAttribute('tabindex', '-1')
  })
})
