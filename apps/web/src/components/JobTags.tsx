import type { JobData } from '@devjobs/shared'
import { Link } from 'react-router'
import {
  formatTechnologyLabel,
  getLabel,
  LEVEL_OPTIONS,
  MODALITY_OPTIONS,
} from '../constants/filters'
import styles from './JobTags.module.css'

export function JobTags({ data }: { data: JobData }) {
  return (
    <ul className={styles.tags} aria-label="Etiquetas">
      <li>
        <Link
          to={`/search?level=${encodeURIComponent(data.level)}`}
          className={styles.highlight}
        >
          {getLabel(LEVEL_OPTIONS, data.level)}
        </Link>
      </li>
      <li>
        <Link
          to={`/search?modality=${encodeURIComponent(data.modality)}`}
          className={styles.highlight}
        >
          {getLabel(MODALITY_OPTIONS, data.modality)}
        </Link>
      </li>
      {data.technology.map((technology) => (
        <li key={technology}>
          <Link
            to={`/search?technology=${encodeURIComponent(technology)}`}
            className={styles.tag}
          >
            {formatTechnologyLabel(technology)}
          </Link>
        </li>
      ))}
    </ul>
  )
}
