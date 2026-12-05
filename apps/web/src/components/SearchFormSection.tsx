import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  formatTechnologyLabel,
  getLabel,
  LEVEL_OPTIONS,
  LOCATION_GROUPS,
  LOCATION_OPTIONS,
  MODALITY_OPTIONS,
  TECHNOLOGY_OPTIONS,
} from '../constants/filters'
import type { SearchFilters } from '../hooks/useJobSearch'
import { useSearchShortcut } from '../hooks/useSearchShortcut'
import searchInput from '../styles/searchInput.module.css'
import styles from './SearchFormSection.module.css'

const DEBOUNCE_MS = 280

interface SearchFormSectionProps {
  text: string
  filters: SearchFilters
  onTextChange: (text: string) => void
  onFilterChange: <K extends keyof SearchFilters>(name: K, value: SearchFilters[K]) => void
  onReset?: () => void
}

interface ActiveCriterion {
  key: 'text' | keyof SearchFilters
  category: string
  value: string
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
  onFilterChange,
  onReset,
}: SearchFormSectionProps) {
  const { inputText, change, commitNow, clearPending } = useDebouncedText(text, onTextChange)
  const inputRef = useRef<HTMLInputElement>(null)
  useSearchShortcut(inputRef)

  const hasCustomTechnology = Boolean(
    filters.technology && !TECHNOLOGY_OPTIONS.some((option) => option.value === filters.technology),
  )
  const hasCustomLocation = Boolean(
    filters.location && !LOCATION_OPTIONS.includes(filters.location),
  )
  const isLocationDisabled = filters.modality === 'remote' && !filters.location

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    commitNow(inputText)
  }

  const handleFilterChange =
    <K extends keyof SearchFilters>(name: K) =>
    (event: ChangeEvent<HTMLSelectElement>) => {
      onFilterChange(name, event.target.value as SearchFilters[K])
    }

  const handleReset = () => {
    clearPending()
    onReset?.()
    inputRef.current?.focus()
  }

  const handleRemoveCriterion = (key: ActiveCriterion['key']) => {
    if (key === 'text') {
      commitNow('')
      inputRef.current?.focus()
      return
    }
    onFilterChange(key, '')
  }

  const activeCriteria: ActiveCriterion[] = []
  if (text) {
    activeCriteria.push({
      key: 'text',
      category: 'Búsqueda',
      value: `«${text}»`,
    })
  }
  if (filters.technology) {
    activeCriteria.push({
      key: 'technology',
      category: 'Tecnología',
      value: formatTechnologyLabel(filters.technology),
    })
  }
  if (filters.location) {
    activeCriteria.push({
      key: 'location',
      category: 'Ubicación',
      value: filters.location,
    })
  }
  if (filters.modality) {
    activeCriteria.push({
      key: 'modality',
      category: 'Modalidad',
      value: getLabel(MODALITY_OPTIONS, filters.modality),
    })
  }
  if (filters.level) {
    activeCriteria.push({
      key: 'level',
      category: 'Nivel',
      value: getLabel(LEVEL_OPTIONS, filters.level),
    })
  }

  return (
    <section className={styles.section}>
      <h1 className={styles.title}>Explorar empleos</h1>
      <p className={styles.lead}>
        Filtra por tecnología, ubicación, modalidad o nivel. Tus favoritos y candidaturas se guardan
        solo en este navegador, sin cuenta.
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
            aria-keyshortcuts="/"
            placeholder="Título, tecnología o empresa"
            value={inputText}
            onChange={(event) => change(event.target.value)}
          />

          {!inputText && (
            <kbd className={styles.shortcutHint} aria-hidden="true">
              /
            </kbd>
          )}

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
            disabled={isLocationDisabled}
            title={isLocationDisabled ? 'Las ofertas remotas no tienen ciudad fija' : undefined}
            data-active={filters.location ? 'true' : undefined}
            value={filters.location}
            onChange={handleFilterChange('location')}
          >
            <option value="">{isLocationDisabled ? 'Sin ciudad (remoto)' : 'Ubicación'}</option>
            {hasCustomLocation && <option value={filters.location}>{filters.location}</option>}
            {LOCATION_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </optgroup>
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
            <option value="">Nivel</option>
            {LEVEL_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {activeCriteria.length > 0 && (
          <div className={styles.activeBar}>
            <ul className={styles.activeList} aria-label="Criterios activos">
              {activeCriteria.map(({ key, category, value }) => (
                <li key={key}>
                  <button
                    type="button"
                    className={styles.activeChip}
                    onClick={() => handleRemoveCriterion(key)}
                    aria-label={`Quitar ${category}: ${value}`}
                  >
                    <span className={styles.chipCategory}>{category}:</span>
                    <span>{value}</span>
                    <svg
                      aria-hidden="true"
                      width="14"
                      height="14"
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
                </li>
              ))}
            </ul>

            {onReset && (
              <button type="button" className={styles.resetButton} onClick={handleReset}>
                Limpiar todo
              </button>
            )}
          </div>
        )}
      </form>
    </section>
  )
}
