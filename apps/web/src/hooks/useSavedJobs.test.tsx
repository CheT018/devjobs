import type { JobSummary } from '@devjobs/shared'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { searchJobs } from '../services/jobs'
import { useApplicationsStore } from '../store/applicationsStore'
import { useFavoritesStore } from '../store/favoritesStore'
import { useSavedJobs } from './useSavedJobs'

vi.mock('../services/jobs', () => ({ searchJobs: vi.fn() }))

function job(id: string): JobSummary {
  return {
    id,
    title: `Oferta ${id}`,
    company: 'Acme',
    location: 'Remoto',
    description: '',
    data: { technology: [], modality: 'remote', level: 'junior' },
  }
}

function renderSavedJobs(path: string) {
  let renders = 0
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  )
  const { result } = renderHook(
    () => {
      renders++
      return useSavedJobs()
    },
    { wrapper },
  )
  return { result, renders: () => renders }
}

describe('useSavedJobs', () => {
  beforeEach(() => {
    useFavoritesStore.setState({ favorites: ['job-1', 'job-2'] })
    useApplicationsStore.setState({ appliedJobIds: ['job-3'] })
    vi.mocked(searchJobs).mockImplementation(async (query) => {
      const ids = new URLSearchParams(query).get('ids')?.split(',') ?? []
      return { data: ids.map(job), total: ids.length, limit: 10, offset: 0 }
    })
  })

  test('en Favoritos, aplicar a una oferta no vuelve a pintar la página', async () => {
    const { result, renders } = renderSavedJobs('/saved')
    await waitFor(() => expect(result.current.jobs).toHaveLength(2))
    const rendersBefore = renders()

    act(() => useApplicationsStore.getState().apply('job-1'))

    expect(renders()).toBe(rendersBefore)
  })

  test('en Candidaturas, cambiar un favorito no vuelve a pintar la página', async () => {
    const { result, renders } = renderSavedJobs('/saved?tab=applications')
    await waitFor(() => expect(result.current.jobs).toHaveLength(1))
    const rendersBefore = renders()

    act(() => useFavoritesStore.getState().toggleFavorite('job-3'))

    expect(renders()).toBe(rendersBefore)
  })

  test('quitar un favorito actualiza la lista de Favoritos', async () => {
    const { result } = renderSavedJobs('/saved')
    await waitFor(() => expect(result.current.jobs).toHaveLength(2))

    act(() => useFavoritesStore.getState().toggleFavorite('job-1'))

    await waitFor(() => expect(result.current.jobs.map(({ id }) => id)).toEqual(['job-2']))
  })

  test('abre Candidaturas automáticamente si no hay favoritos pero sí candidaturas', async () => {
    useFavoritesStore.setState({ favorites: [] })
    useApplicationsStore.setState({ appliedJobIds: ['job-3'] })

    const { result } = renderSavedJobs('/saved')
    await waitFor(() => expect(result.current.jobs).toHaveLength(1))

    expect(result.current.tab).toBe('applications')
    expect(result.current.jobs.map(({ id }) => id)).toEqual(['job-3'])
  })

  test('respeta la pestaña explícita Favoritos aunque esté vacía y haya candidaturas', () => {
    useFavoritesStore.setState({ favorites: [] })
    useApplicationsStore.setState({ appliedJobIds: ['job-3'] })

    const { result } = renderSavedJobs('/saved?tab=favorites')

    expect(result.current.tab).toBe('favorites')
    expect(result.current.isEmpty).toBe(true)
  })
})
