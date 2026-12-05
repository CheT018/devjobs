import type { Job } from '@devjobs/shared'
import DOMPurify from 'dompurify'
import { useMemo } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import snarkdown from 'snarkdown'
import { ApplyButton } from '../components/ApplyButton'
import { FavoriteButton } from '../components/FavoriteButton'
import { JobTags } from '../components/JobTags'
import skeleton from '../components/Skeleton.module.css'
import { useJob } from '../hooks/useJob'
import buttonStyles from '../styles/button.module.css'
import styles from './Detail.module.css'

function JobSection({ title, content }: { title: string; content?: string }) {
  const html = useMemo(() => DOMPurify.sanitize(snarkdown(content ?? '')), [content])

  if (!content) return null

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <div className={styles.sectionContent} dangerouslySetInnerHTML={{ __html: html }} />
    </section>
  )
}

function getBackNavigation(state: unknown): { to: string; label: string } {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const from = (state as { from?: unknown }).from
    if (typeof from === 'string' && from.startsWith('/')) {
      return {
        to: from,
        label: from.startsWith('/saved') ? 'Guardados' : 'Empleos',
      }
    }
  }
  return { to: '/search', label: 'Empleos' }
}

function JobDetail({ job }: { job: Job }) {
  const location = useLocation()
  const backNav = getBackNavigation(location.state)

  return (
    <>
      <title>{`${job.title} en ${job.company} - DevJobs`}</title>
      <meta name="description" content={job.description} />

      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Ruta de navegación">
          <Link to={backNav.to} className={styles.breadcrumbButton}>
            {backNav.label}
          </Link>
          <span className={styles.breadcrumbSeparator} aria-hidden="true">
            /
          </span>
          <span className={styles.breadcrumbCurrent} aria-current="page">
            {job.title}
          </span>
        </nav>
      </div>

      <div className={styles.layout}>
        <header className={styles.header}>
          <h1 className={styles.title}>{job.title}</h1>
          <p className={styles.meta}>
            {job.company} · {job.location}
          </p>
          <JobTags data={job.data} />
        </header>

        <aside className={styles.aside} data-sticky-actions="" aria-label="Acciones de la oferta">
          <ApplyButton jobId={job.id} label="Aplicar ahora" className={styles.applyButton} />
          <FavoriteButton jobId={job.id} showLabel compactOnMobile />
        </aside>

        <div className={styles.body}>
          <JobSection title="Descripción del puesto" content={job.content?.description} />
          <JobSection title="Responsabilidades" content={job.content?.responsibilities} />
          <JobSection title="Requisitos" content={job.content?.requirements} />
          <JobSection title="Acerca de la empresa" content={job.content?.about} />
        </div>
      </div>
    </>
  )
}

const SKELETON_SECTIONS = [4, 5]

function JobDetailSkeleton() {
  return (
    <div role="status">
      <span className={skeleton.visuallyHidden}>Cargando la oferta...</span>

      <div aria-hidden="true">
        <div className={styles.container}>
          <span className={styles.skeletonBreadcrumb} />
        </div>

        <div className={styles.layout}>
          <div className={styles.header}>
            <span className={styles.skeletonTitle} />
            <span className={styles.skeletonTitle} />
            <span className={styles.skeletonMeta} />
            <span className={styles.skeletonTags}>
              <span className={skeleton.pill} />
              <span className={skeleton.pill} />
              <span className={skeleton.pill} />
            </span>
          </div>

          <div className={styles.aside}>
            <span className={styles.skeletonButton} />
            <span className={styles.skeletonButton} />
          </div>

          <div className={styles.body}>
            {SKELETON_SECTIONS.map((lines, index) => (
              <div key={index} className={styles.section}>
                <span className={styles.skeletonSectionTitle} />
                {Array.from({ length: lines }, (_, line) => (
                  <span key={line} className={styles.skeletonLine} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DetailPage() {
  const { id = '' } = useParams()
  const { job, loading, notFound, failed, retry } = useJob(id)

  if (loading) {
    return (
      <main id="main-content" tabIndex={-1} className={styles.page}>
        <title>Cargando... - DevJobs</title>
        <JobDetailSkeleton />
      </main>
    )
  }

  if (notFound) {
    return (
      <main id="main-content" tabIndex={-1} className={styles.page}>
        <title>Oferta no encontrada - DevJobs</title>
        <div className={styles.error}>
          <h1 className={styles.errorTitle}>Oferta no encontrada</h1>
          <Link to="/search" className={styles.errorButton}>
            Ver todos los empleos
          </Link>
        </div>
      </main>
    )
  }

  if (failed || !job) {
    return (
      <main id="main-content" tabIndex={-1} className={styles.page}>
        <title>Error - DevJobs</title>
        <div className={styles.error} role="alert">
          <h1 className={styles.errorTitle}>No se ha podido cargar la oferta</h1>
          <div className={styles.errorActions}>
            <button type="button" className={buttonStyles.secondary} onClick={retry}>
              Reintentar
            </button>
            <Link to="/search" className={styles.errorButton}>
              Ver todos los empleos
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <JobDetail job={job} />
    </main>
  )
}
