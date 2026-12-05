import type { JobSummary } from '@devjobs/shared'
import { useId } from 'react'
import { Link, useLocation } from 'react-router'
import { preloadDetailPage } from '../pages/preload'
import { ApplyButton } from './ApplyButton'
import { FavoriteButton } from './FavoriteButton'
import styles from './JobCard.module.css'
import { JobTags } from './JobTags'

export function JobCard({ job }: { job: JobSummary }) {
  const titleId = useId()
  const location = useLocation()
  const detailPath = `/job/${job.id}`
  const linkState = { from: `${location.pathname}${location.search}` }
  const preload = { onPointerEnter: preloadDetailPage, onFocus: preloadDetailPage }

  return (
    <article
      className={styles.card}
      aria-labelledby={titleId}
      data-modality={job.data.modality}
      data-level={job.data.level}
    >
      <div className={styles.content}>
        <h3 id={titleId} className={styles.heading}>
          <Link className={styles.title} to={detailPath} state={linkState} {...preload}>
            {job.title}
          </Link>
        </h3>
        <small className={styles.meta}>
          {job.company} · {job.location}
        </small>
        <p className={styles.description}>{job.description}</p>
        <JobTags data={job.data} maxTechnologies={4} />
      </div>

      <div className={styles.actions}>
        <ApplyButton
          jobId={job.id}
          describedBy={titleId}
          variant="tonal"
          className={styles.applyAction}
        />
        <FavoriteButton jobId={job.id} describedBy={titleId} />
      </div>
    </article>
  )
}
