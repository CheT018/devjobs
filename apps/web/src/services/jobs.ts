import type { ApiErrorBody, Job, JobLevel, JobModality, JobSummary, Paginated } from '@devjobs/shared'

const API_URL = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { signal })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null
    throw new ApiError(response.status, body?.message ?? response.statusText)
  }

  return (await response.json()) as T
}

export function searchJobs(query: string, signal?: AbortSignal): Promise<Paginated<JobSummary>> {
  return request(query ? `/jobs?${query}` : '/jobs', signal)
}

export function getJob(id: string, signal?: AbortSignal): Promise<Job> {
  return request(`/jobs/${encodeURIComponent(id)}`, signal)
}

export interface CatalogSnapshot {
  jobs: JobSummary[]
  total: number
  byModality: Partial<Record<JobModality, number>>
  byLevel: Partial<Record<JobLevel, number>>
}

function settledTotal(result: PromiseSettledResult<Paginated<JobSummary>>): number | undefined {
  return result.status === 'fulfilled' ? result.value.total : undefined
}

export async function getCatalogSnapshot(signal?: AbortSignal): Promise<CatalogSnapshot> {
  const [preview, remote, hybrid, onsite, junior, mid, senior] = await Promise.allSettled([
    searchJobs('limit=4&offset=0', signal),
    searchJobs('modality=remote&limit=1', signal),
    searchJobs('modality=hybrid&limit=1', signal),
    searchJobs('modality=onsite&limit=1', signal),
    searchJobs('level=junior&limit=1', signal),
    searchJobs('level=mid&limit=1', signal),
    searchJobs('level=senior&limit=1', signal),
  ])

  if (preview.status === 'rejected') {
    throw preview.reason
  }

  return {
    jobs: preview.value.data,
    total: preview.value.total,
    byModality: {
      remote: settledTotal(remote),
      hybrid: settledTotal(hybrid),
      onsite: settledTotal(onsite),
    },
    byLevel: {
      junior: settledTotal(junior),
      mid: settledTotal(mid),
      senior: settledTotal(senior),
    },
  }
}
