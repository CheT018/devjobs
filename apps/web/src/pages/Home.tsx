import { useRef, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import skeleton from '../components/Skeleton.module.css'
import { StatusState } from '../components/StatusState'
import statusStyles from '../components/StatusState.module.css'
import {
  formatTechnologyLabel,
  getLabel,
  LEVEL_OPTIONS,
  MODALITY_OPTIONS,
} from '../constants/filters'
import { useAsync } from '../hooks/useAsync'
import { useSearchShortcut } from '../hooks/useSearchShortcut'
import { getCatalogSnapshot } from '../services/jobs'
import buttonStyles from '../styles/button.module.css'
import searchInput from '../styles/searchInput.module.css'
import styles from './Home.module.css'
import { preloadDetailPage } from './preload'

const QUICK_GROUPS = [
  {
    label: 'Stack',
    items: [
      { label: 'React', to: '/search?technology=react' },
      { label: 'TypeScript', to: '/search?technology=typescript' },
      { label: 'Node.js', to: '/search?technology=node' },
      { label: 'Python', to: '/search?technology=python' },
    ],
  },
  {
    label: 'Filtros',
    items: [
      { label: 'Remoto', to: '/search?modality=remote' },
      { label: 'Junior', to: '/search?level=junior' },
      { label: 'Senior', to: '/search?level=senior' },
    ],
  },
]

function loadCatalogSnapshot(_key: string, signal: AbortSignal) {
  return getCatalogSnapshot(signal)
}

export default function HomePage() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  useSearchShortcut(inputRef)

  const {
    data: snapshot,
    loading: previewLoading,
    error: previewError,
    retry: retryPreview,
  } = useAsync('catalog-snapshot', loadCatalogSnapshot)

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const searchTerm = String(new FormData(event.currentTarget).get('search') ?? '').trim()

    navigate(searchTerm ? `/search?text=${encodeURIComponent(searchTerm)}` : '/search')
  }

  const jobs = snapshot?.jobs ?? []
  const totalJobs = snapshot?.total ?? 0

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <title>DevJobs - Empleos para desarrolladores</title>

      <section className={styles.hero}>
        <div className={styles.heroGrid}>
          <div className={styles.heroMain}>
            <h1 className={styles.title}>Encuentra tu próximo puesto técnico</h1>

            <p className={styles.lead}>
              Busca ofertas de desarrollo por tecnología, ubicación, modalidad y nivel de
              experiencia. Guarda favoritos y sigue candidaturas sin crear cuenta.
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
                  ref={inputRef}
                  className={searchInput.input}
                  name="search"
                  type="search"
                  aria-label="Buscar empleos"
                  aria-keyshortcuts="/"
                  placeholder="Título, tecnología o empresa"
                />

                <kbd className={styles.shortcutHint} aria-hidden="true">
                  /
                </kbd>

                <button type="submit" className={styles.searchButton}>
                  Buscar
                </button>
              </div>
            </form>

            <nav className={styles.quickNav} aria-label="Accesos rápidos">
              {QUICK_GROUPS.map((group) => (
                <div key={group.label} className={styles.quickGroup}>
                  <span className={styles.quickLabel}>{group.label}</span>
                  <ul className={styles.quickList}>
                    {group.items.map(({ label, to }) => (
                      <li key={to}>
                        <Link to={to} className={styles.quickChip}>
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <aside className={styles.catalogIndex} aria-label="Resumen del catálogo">
            <header className={styles.indexHeader}>
              <h2 className={styles.indexTitle}>Índice del catálogo</h2>
              {totalJobs > 0 && <span className={styles.indexTotal}>{totalJobs} ofertas</span>}
            </header>

            {previewLoading ? (
              <div className={styles.indexSkeleton} aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <span key={index} className={styles.indexSkeletonRow} />
                ))}
              </div>
            ) : snapshot ? (
              <div className={styles.indexSections}>
                <div className={styles.indexSection}>
                  <h3 className={styles.indexGroupTitle}>Por modalidad</h3>
                  <ul className={styles.indexList}>
                    {MODALITY_OPTIONS.map(({ value, label }) => (
                      <li key={value}>
                        <Link to={`/search?modality=${value}`} className={styles.indexRow}>
                          <span>{label}</span>
                          <span className={styles.indexCount}>{snapshot.byModality[value]}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.indexSection}>
                  <h3 className={styles.indexGroupTitle}>Por nivel</h3>
                  <ul className={styles.indexList}>
                    {LEVEL_OPTIONS.map(({ value, label }) => (
                      <li key={value}>
                        <Link to={`/search?level=${value}`} className={styles.indexRow}>
                          <span>{label}</span>
                          <span className={styles.indexCount}>{snapshot.byLevel[value]}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className={styles.indexFallback}>
                Explora el catálogo filtrado por modalidad, nivel o tecnología desde el buscador.
              </p>
            )}
          </aside>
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
                  state={{ from: '/' }}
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
                    <div className={styles.previewTags}>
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
                    </div>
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
          <div className={styles.ledger}>
            <StatusState
              role="alert"
              description="No se ha podido cargar la muestra del catálogo."
              actions={
                <>
                  <button type="button" className={buttonStyles.secondary} onClick={retryPreview}>
                    Reintentar
                  </button>
                  <Link to="/search" className={statusStyles.tonalLink}>
                    Ir al buscador
                  </Link>
                </>
              }
            />
          </div>
        ) : (
          <div className={styles.ledger}>
            <StatusState
              description="Consulta el catálogo completo con filtros combinables."
              actions={
                <Link to="/search" className={statusStyles.tonalLink}>
                  Ir al buscador
                </Link>
              }
            />
          </div>
        )}
      </section>

      <section className={styles.capabilities} aria-labelledby="capabilities-heading">
        <h2 id="capabilities-heading" className={skeleton.visuallyHidden}>
          Qué puedes hacer en DevJobs
        </h2>

        <dl className={styles.editorialBand}>
          <div className={styles.editorialItem}>
            <dt>Comparte cualquier búsqueda</dt>
            <dd>
              Cada filtro y página actualiza el enlace para volver a tu selección o compartirla en
              un clic.
            </dd>
          </div>

          <div className={styles.editorialItem}>
            <dt>Guarda ofertas sin crear cuenta</dt>
            <dd>
              Marca favoritos y registra tus candidaturas al instante; todo queda guardado solo en
              este navegador.
            </dd>
          </div>

          <div className={styles.editorialItem}>
            <dt>Fichas completas antes de aplicar</dt>
            <dd>
              Revisa responsabilidades, requisitos, stack técnico y contexto de la empresa con
              lectura clara.
            </dd>
          </div>
        </dl>
      </section>
    </main>
  )
}
