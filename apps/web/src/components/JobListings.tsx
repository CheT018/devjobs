import type { JobSummary } from '@devjobs/shared'
import { JobCard } from './JobCard'
import styles from './JobListings.module.css'

interface JobListingsProps {
  jobs: JobSummary[]
  onClearFilters?: () => void
}

export function JobListings({ jobs, onClearFilters }: JobListingsProps) {
  return (
    <div className={styles.listings}>
      {jobs.length === 0 && (
        <div className={styles.empty}>
          <p>No se han encontrado empleos que coincidan con los criterios de búsqueda.</p>
          {onClearFilters && (
            <button type="button" className={styles.emptyAction} onClick={onClearFilters}>
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  )
}
