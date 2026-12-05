import type { JobData } from '@devjobs/shared'
import { useId } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import {
  formatTechnologyLabel,
  getLabel,
  LEVEL_OPTIONS,
  MODALITY_OPTIONS,
} from '../constants/filters'
import styles from './JobTags.module.css'
import skeleton from './Skeleton.module.css'

type TagParam = 'level' | 'modality' | 'technology'

interface JobTagsProps {
  data: JobData
  maxTechnologies?: number
}

function selectVisibleTechnologies(
  technologies: string[],
  maxTechnologies: number | undefined,
  activeTechnology: string | null,
): { visible: string[]; hiddenCount: number } {
  if (!maxTechnologies || technologies.length <= maxTechnologies) {
    return { visible: technologies, hiddenCount: 0 }
  }

  const visible = technologies.slice(0, maxTechnologies)
  if (activeTechnology) {
    const normalized = activeTechnology.toLowerCase()
    const match = technologies.find((tech) => tech.toLowerCase() === normalized)
    if (match && !visible.some((tech) => tech.toLowerCase() === normalized)) {
      visible[maxTechnologies - 1] = match
    }
  }

  return { visible, hiddenCount: technologies.length - visible.length }
}

export function JobTags({ data, maxTechnologies }: JobTagsProps) {
  const addFilterId = useId()
  const removeFilterId = useId()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const isSearchRoute = pathname === '/search'

  const isActive = (param: TagParam, value: string): boolean => {
    if (!isSearchRoute) return false
    const current = searchParams.get(param)
    if (!current) return false
    return param === 'technology' ? current.toLowerCase() === value.toLowerCase() : current === value
  }

  // En /search combina o alterna el criterio sin perder el texto ni los demás filtros
  const buildTagUrl = (param: TagParam, value: string): string => {
    if (!isSearchRoute) return `/search?${param}=${encodeURIComponent(value)}`

    const next = new URLSearchParams(searchParams)
    next.delete('page')

    if (isActive(param, value)) next.delete(param)
    else next.set(param, value)

    const query = next.toString()
    return query ? `/search?${query}` : '/search'
  }

  const levelActive = isActive('level', data.level)
  const modalityActive = isActive('modality', data.modality)
  const activeTechnology = isSearchRoute ? searchParams.get('technology') : null
  const { visible: visibleTechnologies, hiddenCount } = selectVisibleTechnologies(
    data.technology,
    maxTechnologies,
    activeTechnology,
  )

  const handleTagClick = () => {
    if (!isSearchRoute) return
    const resultsEl = document.getElementById('search-results')
    if (!resultsEl || typeof resultsEl.scrollIntoView !== 'function') return

    // Solo reposiciona si el usuario hizo scroll y el encabezado de resultados quedó fuera de vista
    if (resultsEl.getBoundingClientRect().top < 72) {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      resultsEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
    }
  }

  const levelLabel = getLabel(LEVEL_OPTIONS, data.level)
  const modalityLabel = getLabel(MODALITY_OPTIONS, data.modality)

  return (
    <>
      <ul className={styles.tags} aria-label="Etiquetas">
        <li>
          <Link
            to={buildTagUrl('level', data.level)}
            className={styles.meta}
            data-active={levelActive ? 'true' : undefined}
            aria-current={levelActive ? 'true' : undefined}
            aria-describedby={levelActive ? removeFilterId : addFilterId}
            title={levelActive ? `Quitar filtro: ${levelLabel}` : `Filtrar por ${levelLabel}`}
            onClick={handleTagClick}
          >
            {levelLabel}
          </Link>
        </li>
        <li>
          <Link
            to={buildTagUrl('modality', data.modality)}
            className={styles.meta}
            data-active={modalityActive ? 'true' : undefined}
            aria-current={modalityActive ? 'true' : undefined}
            aria-describedby={modalityActive ? removeFilterId : addFilterId}
            title={
              modalityActive ? `Quitar filtro: ${modalityLabel}` : `Filtrar por ${modalityLabel}`
            }
            onClick={handleTagClick}
          >
            {modalityLabel}
          </Link>
        </li>
        {visibleTechnologies.map((technology) => {
          const techActive = isActive('technology', technology)
          const techLabel = formatTechnologyLabel(technology)
          return (
            <li key={technology}>
              <Link
                to={buildTagUrl('technology', technology)}
                className={styles.tag}
                data-active={techActive ? 'true' : undefined}
                aria-current={techActive ? 'true' : undefined}
                aria-describedby={techActive ? removeFilterId : addFilterId}
                title={techActive ? `Quitar filtro: ${techLabel}` : `Filtrar por ${techLabel}`}
                onClick={handleTagClick}
              >
                {techLabel}
              </Link>
            </li>
          )
        })}
        {hiddenCount > 0 && (
          <li className={styles.more} aria-label={`y ${hiddenCount} tecnologías más`}>
            +{hiddenCount}
          </li>
        )}
      </ul>
      <span id={addFilterId} className={skeleton.visuallyHidden}>
        {isSearchRoute ? 'Añadir filtro a la búsqueda' : 'Filtrar empleos por esta etiqueta'}
      </span>
      {isSearchRoute && (
        <span id={removeFilterId} className={skeleton.visuallyHidden}>
          Quitar filtro activo
        </span>
      )}
    </>
  )
}
