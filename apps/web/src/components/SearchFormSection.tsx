import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  formatTechnologyLabel,
  LEVEL_OPTIONS,
  LOCATION_OPTIONS,
  MODALITY_OPTIONS,
  TECHNOLOGY_OPTIONS,
} from '../constants/filters'
import type { SearchFilters } from '../hooks/useJobSearch'
import searchInput from '../styles/searchInput.module.css'
import styles from './SearchFormSection.module.css'

const DEBOUNCE_MS = 280

interface SearchFormSectionProps {
  text: string
  filters: SearchFilters
  onTextChange: (text: string) => void
  onFiltersChange: (filters: SearchFilters) => void
  onReset?: () => void
}

function useDebouncedText(committedText: string, onCommit: (text: string) => void) {
  const [inputText, setInputText] = useState(committedText)
  const [lastCommitted, setLastCommitted] = useState(committedText)
  const timeoutId = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Si el texto cambia desde fuera (por ejemplo, al navegar atrás), el input lo refleja
  if (committedText !== lastCommitted) {
    setLastCommitted(committedText)
    setInputText(committedText)
  }

  useEffect(() => () => clearTimeout(timeoutId.current), [])

  const commit = (text: string) => {
    clearTimeout(timeoutId.current)
    setLastCommitted(text)
    onCommit(text)
  }

  return {
    inputText,
    change: (text: string) => {
      setInputText(text)
      clearTimeout(timeoutId.current)
      timeoutId.current = setTimeout(() => commit(text), DEBOUNCE_MS)
    },
    commitNow: (text: string) => {
      setInputText(text)
      commit(text)
    },
    clearPending: () => {
      clearTimeout(timeoutId.current)
      setInputText('')
      setLastCommitted('')
    },
  }
}

export function SearchFormSection({
  text,
  filters,
  onTextChange,
  onFiltersChange,
  onReset,
}: SearchFormSectionProps) {
  const { inputText, change, commitNow, clearPending } = useDebouncedText(text, onTextChange)
  const inputRef = useRef<HTMLInputElement>(null)

  const hasActiveFilters = Boolean(
    inputText || filters.technology || filters.location || filters.modality || filters.level,
  )
  const hasCustomTechnology = Boolean(
    filters.technology && !TECHNOLOGY_OPTIONS.some((option) => option.value === filters.technology),
  )
  const hasCustomLocation = Boolean(
    filters.location && !LOCATION_OPTIONS.includes(filters.location),
  )

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    commitNow(inputText)
  }

  const handleFilterChange =
    (name: keyof SearchFilters) => (event: ChangeEvent<HTMLSelectElement>) => {
      const value = event.target.value
      const next: SearchFilters = { ...filters, [name]: value }

      // Evita combinaciones contradictorias (ej. Ubicación: Remoto + Modalidad: Presencial)
      if (name === 'location' && value === 'Remoto' && next.modality && next.modality !== 'remote') {
        next.modality = ''
      }
      if (name === 'modality' && value && value !== 'remote' && next.location === 'Remoto') {
        next.location = ''
      }

      onFiltersChange(next)
    }

  const handleReset = () => {
    clearPending()
    onReset?.()
    inputRef.current?.focus()
  }

  return (
    <section className={styles.section}>
      <h1 className={styles.title}>Explorar empleos</h1>
      <p className={styles.lead}>
        Escribe cualquier tecnología, puesto o empresa en el buscador o combina los filtros.
      </p>

      <form className={styles.form} role="search" onSubmit={handleSubmit}>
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
            type="search"
            name="text"
            aria-label="Buscar empleos"
            placeholder="Buscar empleos por título, tecnología o empresa"
            value={inputText}
            onChange={(event) => change(event.target.value)}
          />

          {inputText && (
            <button
              type="button"
              className={styles.clear}
              aria-label="Limpiar búsqueda"
              title="Limpiar búsqueda"
              onClick={() => {
                commitNow('')
                // El botón desaparece al vaciar el campo: el foco vuelve al campo en vez de perderse
                inputRef.current?.focus()
              }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6l-12 12" />
                <path d="M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className={styles.filters}>
          <select
            className={styles.select}
            name="technology"
            aria-label="Tecnología"
            data-active={filters.technology ? 'true' : undefined}
            value={filters.technology}
            onChange={handleFilterChange('technology')}
          >
            <option value="">Tecnología</option>
            {hasCustomTechnology && (
              <option value={filters.technology}>{formatTechnologyLabel(filters.technology)}</option>
            )}
            {TECHNOLOGY_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <select
            className={styles.select}
            name="location"
            aria-label="Ubicación"
            data-active={filters.location ? 'true' : undefined}
            value={filters.location}
            onChange={handleFilterChange('location')}
          >
            <option value="">Ubicación</option>
            {hasCustomLocation && <option value={filters.location}>{filters.location}</option>}
            {LOCATION_OPTIONS.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>

          <select
            className={styles.select}
            name="modality"
            aria-label="Modalidad"
            data-active={filters.modality ? 'true' : undefined}
            value={filters.modality}
            onChange={handleFilterChange('modality')}
          >
            <option value="">Modalidad</option>
            {MODALITY_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <select
            className={styles.select}
            name="level"
            aria-label="Nivel de experiencia"
            data-active={filters.level ? 'true' : undefined}
            value={filters.level}
            onChange={handleFilterChange('level')}
          >
            <option value="">Nivel de experiencia</option>
            {LEVEL_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {hasActiveFilters && onReset && (
            <button type="button" className={styles.resetButton} onClick={handleReset}>
              Limpiar filtros
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
