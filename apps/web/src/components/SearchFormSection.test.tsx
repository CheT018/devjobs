import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { SearchFilters } from '../hooks/useJobSearch'
import { SearchFormSection } from './SearchFormSection'

const NO_FILTERS: SearchFilters = { technology: '', location: '', modality: '', level: '' }

interface ParentProps {
  initialText: string
  onTextChange: (text: string) => void
  onFiltersChange: (filters: SearchFilters) => void
}

// Hace lo mismo que la página: guarda el texto aplicado y se lo devuelve al formulario
function Parent({ initialText, onTextChange, onFiltersChange }: ParentProps) {
  const [text, setText] = useState(initialText)

  return (
    <SearchFormSection
      text={text}
      filters={NO_FILTERS}
      onTextChange={(newText) => {
        onTextChange(newText)
        setText(newText)
      }}
      onFiltersChange={onFiltersChange}
    />
  )
}

// fireEvent en vez de user-event: user-event espera a temporizadores reales y se
// bloquea con los temporizadores simulados que necesita el debounce
function renderForm(initialText = '') {
  const onTextChange = vi.fn()
  const onFiltersChange = vi.fn()
  render(
    <Parent
      initialText={initialText}
      onTextChange={onTextChange}
      onFiltersChange={onFiltersChange}
    />,
  )
  const input = screen.getByRole('searchbox', { name: 'Buscar empleos' })

  return {
    onTextChange,
    onFiltersChange,
    input,
    type: (value: string) => fireEvent.change(input, { target: { value } }),
  }
}

describe('SearchFormSection', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('aplica el texto 280 ms después de la última pulsación', () => {
    const { type, onTextChange } = renderForm()

    type('re')
    vi.advanceTimersByTime(180)
    type('react')
    vi.advanceTimersByTime(279)
    expect(onTextChange).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(onTextChange).toHaveBeenCalledExactlyOnceWith('react')
  })

  test('al enviar el formulario aplica el texto sin esperar y una sola vez', () => {
    const { input, type, onTextChange } = renderForm()

    type('node')
    fireEvent.submit(input)
    expect(onTextChange).toHaveBeenCalledExactlyOnceWith('node')

    vi.advanceTimersByTime(1000)
    expect(onTextChange).toHaveBeenCalledOnce()
  })

  test('el botón de limpiar vacía el campo y la búsqueda', () => {
    const { input, onTextChange } = renderForm('react')

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }))

    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(onTextChange).toHaveBeenCalledExactlyOnceWith('')
    expect(screen.queryByRole('button', { name: 'Limpiar búsqueda' })).not.toBeInTheDocument()
  })

  test('refleja el texto cuando cambia desde fuera, por ejemplo al navegar atrás', () => {
    const props = { filters: NO_FILTERS, onTextChange: vi.fn(), onFiltersChange: vi.fn() }
    const { rerender } = render(<SearchFormSection text="react" {...props} />)
    const input = screen.getByRole('searchbox', { name: 'Buscar empleos' })
    expect(input).toHaveValue('react')

    rerender(<SearchFormSection text="python" {...props} />)

    expect(input).toHaveValue('python')
  })

  test('al cambiar un filtro conserva los demás', () => {
    const { onFiltersChange } = renderForm()

    fireEvent.change(screen.getByRole('combobox', { name: 'Modalidad' }), {
      target: { value: 'remote' },
    })

    expect(onFiltersChange).toHaveBeenCalledExactlyOnceWith({ ...NO_FILTERS, modality: 'remote' })
  })

  test('sincroniza Ubicación Remoto y Modalidad Presencial para evitar combinaciones imposibles', () => {
    const onFiltersChange = vi.fn()
    const { rerender } = render(
      <SearchFormSection
        text=""
        filters={{ ...NO_FILTERS, modality: 'onsite' }}
        onTextChange={vi.fn()}
        onFiltersChange={onFiltersChange}
      />,
    )

    fireEvent.change(screen.getByRole('combobox', { name: 'Ubicación' }), {
      target: { value: 'Remoto' },
    })
    expect(onFiltersChange).toHaveBeenLastCalledWith({
      ...NO_FILTERS,
      location: 'Remoto',
      modality: '',
    })

    rerender(
      <SearchFormSection
        text=""
        filters={{ ...NO_FILTERS, location: 'Remoto' }}
        onTextChange={vi.fn()}
        onFiltersChange={onFiltersChange}
      />,
    )

    fireEvent.change(screen.getByRole('combobox', { name: 'Modalidad' }), {
      target: { value: 'onsite' },
    })
    expect(onFiltersChange).toHaveBeenLastCalledWith({
      ...NO_FILTERS,
      location: '',
      modality: 'onsite',
    })
  })

  test('muestra filtros personalizados de la URL aunque no estén en la lista fija', () => {
    render(
      <SearchFormSection
        text=""
        filters={{ ...NO_FILTERS, technology: 'rust', location: 'Sevilla' }}
        onTextChange={vi.fn()}
        onFiltersChange={vi.fn()}
      />,
    )

    const techSelect = screen.getByRole('combobox', { name: 'Tecnología' })
    expect(techSelect).toHaveValue('rust')
    expect(screen.getByRole('option', { name: 'Rust' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Ubicación' })).toHaveValue('Sevilla')
  })

  test('marca con data-active="true" los filtros seleccionados', () => {
    render(
      <SearchFormSection
        text=""
        filters={{ ...NO_FILTERS, technology: 'react', level: 'senior' }}
        onTextChange={vi.fn()}
        onFiltersChange={vi.fn()}
      />,
    )

    expect(screen.getByRole('combobox', { name: 'Tecnología' })).toHaveAttribute(
      'data-active',
      'true',
    )
    expect(screen.getByRole('combobox', { name: 'Nivel de experiencia' })).toHaveAttribute(
      'data-active',
      'true',
    )
    expect(screen.getByRole('combobox', { name: 'Ubicación' })).not.toHaveAttribute('data-active')
    expect(screen.getByRole('combobox', { name: 'Modalidad' })).not.toHaveAttribute('data-active')
  })

  test('muestra «Limpiar filtros» cuando hay criterios activos y resetea todo', () => {
    const onReset = vi.fn()
    function ResettableParent() {
      const [text, setText] = useState('react')
      const [filters, setFilters] = useState<SearchFilters>({ ...NO_FILTERS, level: 'senior' })
      return (
        <SearchFormSection
          text={text}
          filters={filters}
          onTextChange={setText}
          onFiltersChange={setFilters}
          onReset={() => {
            onReset()
            setText('')
            setFilters(NO_FILTERS)
          }}
        />
      )
    }

    render(<ResettableParent />)

    const input = screen.getByRole('searchbox', { name: 'Buscar empleos' })
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))

    expect(onReset).toHaveBeenCalledOnce()
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
  })
})
