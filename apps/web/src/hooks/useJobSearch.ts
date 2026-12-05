import type { JobLevel, JobModality } from '@devjobs/shared'
import { useSearchParams } from 'react-router'
import { LEVEL_OPTIONS, MODALITY_OPTIONS, RESULTS_PER_PAGE, type Option } from '../constants/filters'
import { searchJobs } from '../services/jobs'
import { getCurrentPage } from '../utils/searchParams'
import { useAsync } from './useAsync'

export interface SearchFilters {
  technology: string
  location: string
  modality: JobModality | ''
  level: JobLevel | ''
}

function toOptionValue<T extends string>(options: Option<T>[], value: string | null): T | '' {
  return options.find((option) => option.value === value)?.value ?? ''
}

// La URL es la única fuente de verdad de la búsqueda
export function useJobSearch() {
  const [searchParams, setSearchParams] = useSearchParams()

  const text = searchParams.get('text') ?? ''
  const filters: SearchFilters = {
    technology: searchParams.get('technology') ?? '',
    location: searchParams.get('location') ?? '',
    modality: toOptionValue(MODALITY_OPTIONS, searchParams.get('modality')),
    level: toOptionValue(LEVEL_OPTIONS, searchParams.get('level')),
  }
  const currentPage = getCurrentPage(searchParams)

  const query = new URLSearchParams()
  for (const [name, value] of Object.entries({ text, ...filters })) {
    if (value) query.set(name, value)
  }
  query.set('limit', String(RESULTS_PER_PAGE))
  query.set('offset', String((currentPage - 1) * RESULTS_PER_PAGE))

  const { data, error, loading, retry } = useAsync(query.toString(), searchJobs)

  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / RESULTS_PER_PAGE)
  const hasActiveSearch = Boolean(
    text || filters.technology || filters.location || filters.modality || filters.level,
  )
  const isPageOutOfRange = !loading && total > 0 && currentPage > totalPages

  // Cambiar la búsqueda vuelve siempre a la primera página y evalúa solo el campo modificado
  const updateParams = (changes: Record<string, string>, options?: { replace: boolean }) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous)

      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value)
        else next.delete(name)
      }

      next.delete('page')
      return next
    }, options)
  }

  const setFilter = <K extends keyof SearchFilters>(name: K, value: SearchFilters[K]) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous)

      if (value) next.set(name, value)
      else next.delete(name)

      // Las ofertas remotas no tienen ciudad fija: evitar combinaciones imposibles Ciudad + Remoto
      if (name === 'modality' && value === 'remote') {
        next.delete('location')
      }

      next.delete('page')
      return next
    })
  }

  return {
    text,
    filters,
    currentPage,
    jobs: data?.data ?? [],
    total,
    totalPages,
    hasActiveSearch,
    isPageOutOfRange,
    loading,
    failed: error !== null,
    retry,
    setText: (newText: string) => updateParams({ text: newText }, { replace: true }),
    setFilter,
    clearAll: () => setSearchParams({}),
  }
}
