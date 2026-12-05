import type { JobSummary, Paginated } from '@devjobs/shared'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { RESULTS_PER_PAGE } from '../constants/filters'
import { searchJobs } from '../services/jobs'
import { useApplicationsStore } from '../store/applicationsStore'
import { useFavoritesStore } from '../store/favoritesStore'
import { getCurrentPage } from '../utils/searchParams'
import { useAsync } from './useAsync'

export type SavedTab = 'favorites' | 'applications'

const NO_JOBS: Paginated<JobSummary> = { data: [], total: 0, limit: RESULTS_PER_PAGE, offset: 0 }
const NO_IDS: string[] = []

function loadSavedJobs(query: string, signal: AbortSignal) {
  return query ? searchJobs(query, signal) : Promise.resolve(NO_JOBS)
}

export function useSavedJobs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const explicitTab = searchParams.get('tab')

  // Si el usuario entra a /saved sin pestaña y solo tiene candidaturas, abrimos esa pestaña
  const [autoOpenApplications] = useState(
    () =>
      explicitTab === null &&
      useFavoritesStore.getState().favorites.length === 0 &&
      useApplicationsStore.getState().appliedJobIds.length > 0,
  )

  useEffect(() => {
    if (explicitTab === null && autoOpenApplications) {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous)
          next.set('tab', 'applications')
          return next
        },
        { replace: true },
      )
    }
  }, [explicitTab, autoOpenApplications, setSearchParams])

  const tab: SavedTab =
    explicitTab === 'applications' || (explicitTab === null && autoOpenApplications)
      ? 'applications'
      : 'favorites'

  // Solo se escucha la lista de la pestaña abierta: aplicar a una oferta desde Favoritos no
  // cambia lo que se ve y no debe volver a pintar toda la página
  const favoriteIds = useFavoritesStore((state) => (tab === 'favorites' ? state.favorites : NO_IDS))
  const appliedIds = useApplicationsStore((state) =>
    tab === 'applications' ? state.appliedJobIds : NO_IDS,
  )
  const ids = tab === 'favorites' ? favoriteIds : appliedIds

  // Al quitar el último favorito de la última página, se muestra la anterior en vez de una vacía
  const lastPage = Math.max(1, Math.ceil(ids.length / RESULTS_PER_PAGE))
  const currentPage = Math.min(getCurrentPage(searchParams), lastPage)

  const query =
    ids.length > 0
      ? new URLSearchParams({
          ids: ids.join(','),
          limit: String(RESULTS_PER_PAGE),
          offset: String((currentPage - 1) * RESULTS_PER_PAGE),
        }).toString()
      : ''

  const { data, error, loading, retry } = useAsync(query, loadSavedJobs)
  const pageSize = Math.min(RESULTS_PER_PAGE, ids.length - (currentPage - 1) * RESULTS_PER_PAGE)

  const jobs = data?.data ?? []
  const total = data?.total ?? 0

  return {
    tab,
    currentPage,
    jobs,
    pageSize,
    totalPages: Math.ceil(total / RESULTS_PER_PAGE),
    loading,
    isEmpty: ids.length === 0 || (!loading && jobs.length === 0),
    failed: error !== null,
    retry,
  }
}
