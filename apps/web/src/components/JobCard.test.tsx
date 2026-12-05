import type { JobSummary } from '@devjobs/shared'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { preloadDetailPage } from '../pages/preload'
import { useApplicationsStore } from '../store/applicationsStore'
import { useFavoritesStore } from '../store/favoritesStore'
import { useToastStore } from '../store/toastStore'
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

function renderCard(job: JobSummary = JOB, initialEntry = '/') {
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <JobCard job={job} />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

describe('JobCard', () => {
  beforeEach(() => {
    useFavoritesStore.setState({ favorites: [] })
    useApplicationsStore.setState({ appliedJobIds: [] })
    useToastStore.setState({ toast: null })
    vi.mocked(preloadDetailPage).mockClear()
  })

  test('muestra la oferta y enlaza a su detalle y filtros desde las etiquetas', () => {
    renderCard()

    expect(screen.getByRole('link', { name: JOB.title })).toHaveAttribute('href', '/job/job-1')
    expect(screen.getByText('Acme · Remoto')).toBeInTheDocument()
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

  test('en /search las etiquetas combinan o alternan criterios y marcan los activos', () => {
    renderCard(JOB, '/search?modality=remote&page=2')

    const remoteLink = screen.getByRole('link', { name: 'Remoto' })
    expect(remoteLink).toHaveAttribute('data-active', 'true')
    expect(remoteLink).toHaveAttribute('href', '/search')
    expect(remoteLink).toHaveAccessibleDescription('Quitar filtro activo')

    const reactLink = screen.getByRole('link', { name: 'React' })
    expect(reactLink).not.toHaveAttribute('data-active')
    expect(reactLink).toHaveAttribute('href', '/search?modality=remote&technology=react')
    expect(reactLink).toHaveAccessibleDescription('Añadir filtro a la búsqueda')
  })

  test('limita las tecnologías visibles a 4 y muestra el contador +N', () => {
    renderCard({
      ...JOB,
      data: {
        ...JOB.data,
        technology: ['react', 'typescript', 'node', 'postgresql', 'docker', 'aws'],
      },
    })

    expect(screen.getByRole('link', { name: 'PostgreSQL' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Docker' })).not.toBeInTheDocument()
    expect(screen.getByText('+2')).toBeInTheDocument()
  })

  test('marca y desmarca la oferta como favorita emitiendo confirmación en ambos casos', async () => {
    const user = renderCard()

    await user.click(screen.getByRole('button', { name: 'Agregar a favoritos' }))

    const remove = screen.getByRole('button', { name: 'Quitar de favoritos' })
    expect(remove).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('devjobs-favorites')).toContain('job-1')
    expect(useToastStore.getState().toast?.message).toBe('Oferta guardada en favoritos.')

    await user.click(remove)

    expect(screen.getByRole('button', { name: 'Agregar a favoritos' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(useFavoritesStore.getState().favorites).toEqual([])
    expect(useToastStore.getState().toast?.message).toBe('Oferta quitada de favoritos.')
  })

  test('asocia Aplicar y Favoritos con el título de la oferta mediante aria-describedby', () => {
    renderCard()

    expect(screen.getByRole('button', { name: 'Aplicar' })).toHaveAccessibleDescription(JOB.title)
    expect(screen.getByRole('button', { name: 'Agregar a favoritos' })).toHaveAccessibleDescription(
      JOB.title,
    )
  })

  test('al aplicar, muestra estado y retirada sin depender de hover y permite retirar', async () => {
    const user = renderCard()

    await user.click(screen.getByRole('button', { name: 'Aplicar' }))

    const applied = screen.getByRole('button', { name: /Aplicado/ })
    expect(applied).toHaveTextContent('Aplicado')
    expect(applied).toHaveTextContent('Retirar')
    expect(applied).toHaveAttribute('data-just-applied', 'true')
    expect(applied).toHaveAccessibleDescription(JOB.title)

    await user.unhover(applied)
    expect(applied).not.toHaveAttribute('data-just-applied')

    useApplicationsStore.getState().apply('job-1')
    expect(useApplicationsStore.getState().appliedJobIds).toEqual(['job-1'])

    await user.click(applied)

    expect(screen.getByRole('button', { name: 'Aplicar' })).toBeVisible()
    expect(useApplicationsStore.getState().appliedJobIds).toEqual([])
  })

  test('precarga la página de detalle al pasar el ratón o al enfocar el título', async () => {
    const user = renderCard()

    const titleLink = screen.getByRole('link', { name: JOB.title })
    await user.hover(titleLink)
    expect(preloadDetailPage).toHaveBeenCalledTimes(1)

    await user.tab()
    expect(titleLink).toHaveFocus()
    expect(preloadDetailPage).toHaveBeenCalledTimes(2)
  })
})
