import type { Job } from '@devjobs/shared'
import DOMPurify from 'dompurify'
import { useId, useMemo } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import snarkdown from 'snarkdown'
import { ApplyButton } from '../components/ApplyButton'
import { CopyLinkButton } from '../components/CopyLinkButton'
import { FavoriteButton } from '../components/FavoriteButton'
import { JobTags } from '../components/JobTags'
import skeleton from '../components/Skeleton.module.css'
import { StatusState } from '../components/StatusState'
import statusStyles from '../components/StatusState.module.css'
import { getLabel, LEVEL_OPTIONS, MODALITY_OPTIONS } from '../constants/filters'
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
      if (from === '/') return { to: '/', label: 'Inicio' }
      if (from.startsWith('/saved')) return { to: from, label: 'Guardados' }
      return { to: from, label: 'Empleos' }
    }
  }
  return { to: '/search', label: 'Empleos' }
}

function JobDetail({ job }: { job: Job }) {
  const titleId = useId()
  const location = useLocation()
  const backNav = getBackNavigation(location.state)
  const modalityLabel = getLabel(MODALITY_OPTIONS, job.data.modality)
  const showLocationRow = job.location.trim().toLowerCase() !== modalityLabel.trim().toLowerCase()

  return (
    <>
      <title>{`${job.title} en ${job.company} - DevJobs`}</title>
      <meta name="description" content={job.description} />

      <div className={styles.container}>
        <div className={styles.topBar}>
          <nav className={styles.breadcrumb} aria-label="Ruta de navegación">
            <ol className={styles.breadcrumbList}>
              <li className={styles.breadcrumbItem}>
                <Link to={backNav.to} className={styles.breadcrumbButton}>
                  <svg
                    aria-hidden="true"
                    className={styles.breadcrumbBackIcon}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12l14 0" />
                    <path d="M5 12l6 6" />
                    <path d="M5 12l6 -6" />
                  </svg>
                  {backNav.label}
                </Link>
              </li>
              <li className={styles.breadcrumbCurrentItem} aria-current="page">
                <span className={styles.breadcrumbSeparator} aria-hidden="true">
                  /
                </span>
                <span className={styles.breadcrumbCurrent}>{job.title}</span>
              </li>
            </ol>
          </nav>

          <CopyLinkButton compactOnMobile />
        </div>
      </div>

      <div className={styles.layout}>
        <header className={styles.header}>
          <h1 id={titleId} className={styles.title}>
            {job.title}
          </h1>
          <p className={styles.meta}>
            {job.company} · {job.location}
          </p>
          <JobTags data={job.data} />
        </header>

        <aside className={styles.aside} data-sticky-actions="" aria-label="Acciones de la oferta">
          <dl className={styles.summaryList}>
            <div className={styles.summaryRow}>
              <dt>Empresa</dt>
              <dd>{job.company}</dd>
            </div>
            {showLocationRow && (
              <div className={styles.summaryRow}>
                <dt>Ubicación</dt>
                <dd>{job.location}</dd>
              </div>
            )}
            <div className={styles.summaryRow}>
              <dt>Modalidad</dt>
              <dd>{modalityLabel}</dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>Nivel</dt>
              <dd>{getLabel(LEVEL_OPTIONS, job.data.level)}</dd>
            </div>
          </dl>

          <div className={styles.asideActions}>
            <ApplyButton
              jobId={job.id}
              describedBy={titleId}
              label="Aplicar ahora"
              className={styles.applyButton}
            />
            <FavoriteButton jobId={job.id} describedBy={titleId} showLabel compactOnMobile />
          </div>

          <p className={styles.asideNote}>Se guarda solo en este navegador, sin cuenta.</p>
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
            <div className={styles.summaryList}>
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className={styles.summaryRow}>
                  <span className={styles.skeletonSummaryLabel} />
                  <span className={styles.skeletonSummaryValue} />
                </div>
              ))}
            </div>
            <div className={styles.asideActions}>
              <span className={styles.skeletonButton} />
              <span className={styles.skeletonButton} />
            </div>
            <span className={styles.skeletonAsideNote} />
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
        <StatusState
          variant="page"
          title="Oferta no encontrada"
          titleAs="h1"
          description="La oferta que buscas no existe o ya no forma parte del catálogo."
          actions={
            <Link to="/search" className={statusStyles.primaryLink}>
              Ver todos los empleos
            </Link>
          }
        />
      </main>
    )
  }

  if (failed || !job) {
    return (
      <main id="main-content" tabIndex={-1} className={styles.page}>
        <title>Error - DevJobs</title>
        <StatusState
          variant="page"
          role="alert"
          title="No se ha podido cargar la oferta"
          titleAs="h1"
          description="Comprueba tu conexión e inténtalo de nuevo o vuelve al listado."
          actions={
            <>
              <button type="button" className={buttonStyles.secondary} onClick={retry}>
                Reintentar
              </button>
              <Link to="/search" className={statusStyles.tonalLink}>
                Ver todos los empleos
              </Link>
            </>
          }
        />
      </main>
    )
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <JobDetail job={job} />
    </main>
  )
}
