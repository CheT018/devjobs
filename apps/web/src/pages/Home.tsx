import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import skeleton from '../components/Skeleton.module.css'
import {
  formatTechnologyLabel,
  getLabel,
  LEVEL_OPTIONS,
  MODALITY_OPTIONS,
} from '../constants/filters'
import { useAsync } from '../hooks/useAsync'
import { preloadDetailPage } from './preload'
import { searchJobs } from '../services/jobs'
import buttonStyles from '../styles/button.module.css'
import searchInput from '../styles/searchInput.module.css'
import styles from './Home.module.css'

const PREVIEW_QUERY = 'limit=4&offset=0'

const QUICK_ACCESS = [
  { label: 'Remoto', to: '/search?modality=remote' },
  { label: 'React', to: '/search?technology=react' },
  { label: 'TypeScript', to: '/search?technology=typescript' },
  { label: 'Node.js', to: '/search?technology=node' },
  { label: 'Python', to: '/search?technology=python' },
  { label: 'Junior', to: '/search?level=junior' },
  { label: 'Senior', to: '/search?level=senior' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const {
    data: preview,
    loading: previewLoading,
    error: previewError,
    retry: retryPreview,
  } = useAsync(PREVIEW_QUERY, searchJobs)

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const searchTerm = String(new FormData(event.currentTarget).get('search') ?? '').trim()

    navigate(searchTerm ? `/search?text=${encodeURIComponent(searchTerm)}` : '/search')
  }

  const jobs = preview?.data ?? []
  const totalJobs = preview?.total ?? 0

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <title>DevJobs - Empleos para desarrolladores</title>

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.title}>Encuentra tu próximo puesto técnico</h1>

          <p className={styles.lead}>
            Busca ofertas de desarrollo por tecnología, ubicación, modalidad y nivel de experiencia.
            Guarda favoritos y sigue candidaturas sin crear cuenta.
          </p>

          <form className={styles.form} role="search" onSubmit={handleSearch}>
            <div className={styles.searchBar}>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.searchIcon}
              >
                <path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
                <path d="M21 21l-6 -6" />
              </svg>

              <input
                className={searchInput.input}
                name="search"
                type="search"
                aria-label="Buscar empleos"
                placeholder="Buscar empleos por título, tecnología o empresa"
              />

              <button type="submit" className={styles.searchButton}>
                Buscar
              </button>
            </div>
          </form>

          <nav className={styles.quickNav} aria-label="Accesos rápidos">
            <span className={styles.quickLabel}>Accesos rápidos</span>
            <ul className={styles.quickList}>
              {QUICK_ACCESS.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className={styles.quickChip}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section className={styles.catalog} aria-labelledby="catalog-heading">
        <header className={styles.catalogHeader}>
          <div className={styles.catalogHeadingGroup}>
            <h2 id="catalog-heading" className={styles.catalogTitle}>
              Ofertas en el catálogo
            </h2>
            {totalJobs > 0 && <span className={styles.catalogTotal}>{totalJobs} disponibles</span>}
          </div>

          <Link to="/search" className={styles.catalogAllLink}>
            Explorar todas
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12l14 0" />
              <path d="M13 18l6 -6" />
              <path d="M13 6l6 6" />
            </svg>
          </Link>
        </header>

        {previewLoading ? (
          <div className={styles.ledger} role="status">
            <span className={skeleton.visuallyHidden}>Cargando ofertas del catálogo...</span>
            <div aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className={styles.previewSkeletonRow}>
                  <div className={styles.previewSkeletonMain}>
                    <span className={styles.previewSkeletonTitle} />
                    <span className={styles.previewSkeletonMeta} />
                  </div>
                  <div className={styles.previewSkeletonTags}>
                    <span className={skeleton.pill} />
                    <span className={skeleton.pill} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : jobs.length > 0 ? (
          <ul className={styles.ledger}>
            {jobs.map((job) => (
              <li key={job.id} className={styles.ledgerItem}>
                <Link
                  to={`/job/${job.id}`}
                  state={{ from: '/search' }}
                  className={styles.previewRow}
                  onPointerEnter={preloadDetailPage}
                  onFocus={preloadDetailPage}
                >
                  <div className={styles.previewMain}>
                    <h3 className={styles.previewTitle}>{job.title}</h3>
                    <p className={styles.previewMeta}>
                      {job.company} · {job.location}
                    </p>
                  </div>

                  <div className={styles.previewRight}>
                    <span className={styles.previewBadge}>
                      {getLabel(LEVEL_OPTIONS, job.data.level)}
                    </span>
                    <span className={styles.previewBadge}>
                      {getLabel(MODALITY_OPTIONS, job.data.modality)}
                    </span>
                    {job.data.technology.slice(0, 2).map((tech) => (
                      <span key={tech} className={styles.previewTech}>
                        {formatTechnologyLabel(tech)}
                      </span>
                    ))}
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={styles.previewArrow}
                    >
                      <path d="M9 6l6 6l-6 6" />
                    </svg>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : previewError ? (
          <div className={styles.catalogFallback} role="alert">
            <p>No se ha podido cargar la muestra del catálogo.</p>
            <div className={styles.catalogFallbackActions}>
              <button type="button" className={buttonStyles.secondary} onClick={retryPreview}>
                Reintentar
              </button>
              <Link to="/search" className={styles.catalogFallbackLink}>
                Ir al buscador
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.catalogFallback}>
            <p>Consulta el catálogo completo con filtros combinables.</p>
            <Link to="/search" className={styles.catalogFallbackLink}>
              Ir al buscador
            </Link>
          </div>
        )}
      </section>

      <section className={styles.capabilities} aria-labelledby="capabilities-heading">
        <h2 id="capabilities-heading" className={skeleton.visuallyHidden}>
          Qué puedes hacer en DevJobs
        </h2>

        <div className={styles.capabilityGrid}>
          <div className={styles.capability}>
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
              <path d="M4 6l8 0" />
              <path d="M16 6l4 0" />
              <path d="M8 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
              <path d="M4 12l2 0" />
              <path d="M10 12l10 0" />
              <path d="M17 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
              <path d="M4 18l11 0" />
              <path d="M19 18l1 0" />
            </svg>
            <div>
              <h3>Búsqueda y filtros en la URL</h3>
              <p>
                Filtra por tecnología, ubicación, modalidad y nivel; cada resultado conserva su
                propio enlace compartible.
              </p>
            </div>
          </div>

          <div className={styles.capability}>
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" />
            </svg>
            <div>
              <h3>Favoritos y candidaturas sin registro</h3>
              <p>
                Marca ofertas de interés y registra tus aplicaciones en este navegador sin crear una
                cuenta.
              </p>
            </div>
          </div>

          <div className={styles.capability}>
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 3v4a1 1 0 0 0 1 1h4" />
              <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
              <path d="M9 17h6" />
              <path d="M9 13h6" />
            </svg>
            <div>
              <h3>Detalle técnico completo</h3>
              <p>
                Cada oferta reúne descripción, responsabilidades, requisitos y contexto de la
                empresa en lectura clara.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
