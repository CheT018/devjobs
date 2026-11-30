import type { JobSummary } from '@devjobs/shared'
import { Link } from 'react-router'
import { ApplyButton } from './ApplyButton'
import { FavoriteButton } from './FavoriteButton'
import styles from './JobCard.module.css'
import { JobTags } from './JobTags'

export function JobCard({ job }: { job: JobSummary }) {
  const detailPath = `/job/${job.id}`

  return (
    <article
      className={styles.card}
      data-modality={job.data.modality}
      data-level={job.data.level}
    >
      <div>
        <h3 className={styles.heading}>
          <Link className={styles.title} to={detailPath}>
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
        <Link to={detailPath} className={styles.details}>
          Ver detalles
        </Link>
        <ApplyButton jobId={job.id} />
        <FavoriteButton jobId={job.id} />
      </div>
    </article>
  )
}
