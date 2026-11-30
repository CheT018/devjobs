import type { JobSummary } from '@devjobs/shared'
import { Link } from 'react-router'
import { preloadDetailPage } from '../pages/preload'
import { ApplyButton } from './ApplyButton'
import { FavoriteButton } from './FavoriteButton'
import styles from './JobCard.module.css'
import { JobTags } from './JobTags'

export function JobCard({ job }: { job: JobSummary }) {
  const detailPath = `/job/${job.id}`
  const preload = { onPointerEnter: preloadDetailPage, onFocus: preloadDetailPage }

  return (
    <article
      className={styles.card}
      data-modality={job.data.modality}
      data-level={job.data.level}
    >
      <div>
        <h3 className={styles.heading}>
          <Link className={styles.title} to={detailPath} {...preload}>
            {job.title}
          </Link>
        </h3>
        <small className={styles.meta}>
          {job.company} | {job.location}
        </small>
        <p className={styles.description}>{job.description}</p>
        <JobTags data={job.data} />
      </div>

      <div className={styles.actions}>
        <Link to={detailPath} className={styles.details} {...preload}>
          Ver detalles
        </Link>
        <ApplyButton jobId={job.id} />
        <FavoriteButton jobId={job.id} />
      </div>
    </article>
  )
}
