import type { JobSummary } from '@devjobs/shared'
import buttonStyles from '../styles/button.module.css'
import { JobCard } from './JobCard'
import styles from './JobListings.module.css'
import { StatusState } from './StatusState'

export interface RelaxableCriterion {
  key: string
  label: string
  onRemove: () => void
}

interface JobListingsProps {
  jobs: JobSummary[]
  activeCriteria?: RelaxableCriterion[]
  emptyDescription?: string
  clearLabel?: string
  onClearFilters?: () => void
}

export function JobListings({
  jobs,
  activeCriteria = [],
  emptyDescription = 'No se han encontrado empleos que coincidan con los criterios de búsqueda.',
  clearLabel = 'Limpiar filtros',
  onClearFilters,
}: JobListingsProps) {
  return (
    <div className={styles.listings}>
      {jobs.length === 0 && (
        <StatusState
          description={emptyDescription}
          actions={
            onClearFilters && (
              <button type="button" className={buttonStyles.tonal} onClick={onClearFilters}>
                {clearLabel}
              </button>
            )
          }
        >
          {activeCriteria.length > 0 && (
            <div className={styles.relaxBox}>
              <p className={styles.relaxHint}>
                Prueba a quitar alguno de los criterios activos para ampliar los resultados:
              </p>
              <ul className={styles.relaxList}>
                {activeCriteria.map(({ key, label, onRemove }) => (
                  <li key={key}>
                    <button type="button" className={styles.relaxChip} onClick={onRemove}>
                      Quitar {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </StatusState>
      )}

      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  )
}
