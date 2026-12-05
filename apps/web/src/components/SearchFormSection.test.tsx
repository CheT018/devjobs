import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { SearchFilters } from '../hooks/useJobSearch'
import { SearchFormSection } from './SearchFormSection'

const NO_FILTERS: SearchFilters = { technology: '', location: '', modality: '', level: '' }

type OnFilterChange = <K extends keyof SearchFilters>(name: K, value: SearchFilters[K]) => void

interface ParentProps {
  initialText: string
  onTextChange: (text: string) => void
  onFilterChange: OnFilterChange
}

// Hace lo mismo que la página: guarda el texto aplicado y se lo devuelve al formulario
function Parent({ initialText, onTextChange, onFilterChange }: ParentProps) {
  const [text, setText] = useState(initialText)

  return (
    <SearchFormSection
      text={text}
      filters={NO_FILTERS}
      onTextChange={(newText) => {
        onTextChange(newText)
        setText(newText)
      }}
      onFilterChange={onFilterChange}
    />
  )
}

// fireEvent en vez de user-event: user-event espera a temporizadores reales y se
// bloquea con los temporizadores simulados que necesita el debounce
function renderForm(initialText = '') {
  const onTextChange = vi.fn()
  const onFilterChange = vi.fn<OnFilterChange>()
  render(
    <Parent
      initialText={initialText}
      onTextChange={onTextChange}
      onFilterChange={onFilterChange}
    />,
  )
  const input = screen.getByRole('searchbox', { name: 'Buscar empleos' })

  return {
    onTextChange,
    onFilterChange,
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
    const props = { filters: NO_FILTERS, onTextChange: vi.fn(), onFilterChange: vi.fn() }
    const { rerender } = render(<SearchFormSection text="react" {...props} />)
    const input = screen.getByRole('searchbox', { name: 'Buscar empleos' })
    expect(input).toHaveValue('react')

    rerender(<SearchFormSection text="python" {...props} />)

    expect(input).toHaveValue('python')
  })

  test('al cambiar un filtro notifica solo el campo modificado para evitar cierres obsoletos', () => {
    const { onFilterChange } = renderForm()

    fireEvent.change(screen.getByRole('combobox', { name: 'Modalidad' }), {
      target: { value: 'remote' },
    })

    expect(onFilterChange).toHaveBeenCalledExactlyOnceWith('modality', 'remote')
  })

  test('separa Ubicación (ciudades) de Modalidad (Remoto) y ofrece las 15 tecnologías principales', () => {
    renderForm()

    const locationSelect = screen.getByRole('combobox', { name: 'Ubicación' })
    const options = Array.from(locationSelect.querySelectorAll('option')).map((opt) => opt.value)
    expect(options).not.toContain('Remoto')
    expect(options).toContain('Madrid')

    const techSelect = screen.getByRole('combobox', { name: 'Tecnología' })
    const techValues = Array.from(techSelect.querySelectorAll('option')).map((opt) => opt.value)
    expect(techValues).toHaveLength(16)
    expect(techValues).toContain('golang')
    expect(techValues).toContain('nextjs')
    expect(techValues).toContain('vue')
  })

  test('deshabilita Ubicación cuando Modalidad es Remoto y no hay ciudad seleccionada', () => {
    render(
      <SearchFormSection
        text=""
        filters={{ ...NO_FILTERS, modality: 'remote' }}
        onTextChange={vi.fn()}
        onFilterChange={vi.fn()}
      />,
    )

    const locationSelect = screen.getByRole('combobox', { name: 'Ubicación' })
    expect(locationSelect).toBeDisabled()
    expect(screen.getByRole('option', { name: 'Solo remoto' })).toBeInTheDocument()
  })

  test('muestra filtros personalizados de la URL aunque no estén en la lista fija', () => {
    render(
      <SearchFormSection
        text=""
        filters={{ ...NO_FILTERS, technology: 'rust', location: 'Remoto' }}
        onTextChange={vi.fn()}
        onFilterChange={vi.fn()}
      />,
    )

    const techSelect = screen.getByRole('combobox', { name: 'Tecnología' })
    expect(techSelect).toHaveValue('rust')
    expect(screen.getByRole('option', { name: 'Rust' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Ubicación' })).toHaveValue('Remoto')
  })

  test('marca con data-active="true" los filtros seleccionados y muestra chips removibles', () => {
    const onFilterChange = vi.fn()
    render(
      <SearchFormSection
        text=""
        filters={{ ...NO_FILTERS, technology: 'react', level: 'senior' }}
        onTextChange={vi.fn()}
        onFilterChange={onFilterChange}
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

    fireEvent.click(screen.getByRole('button', { name: 'Quitar Tecnología: React' }))
    expect(onFilterChange).toHaveBeenCalledWith('technology', '')
  })

  test('muestra «Limpiar todo» cuando hay criterios activos y resetea todo', () => {
    const onReset = vi.fn()
    function ResettableParent() {
      const [text, setText] = useState('react')
      const [filters, setFilters] = useState<SearchFilters>({ ...NO_FILTERS, level: 'senior' })
      return (
        <SearchFormSection
          text={text}
          filters={filters}
          onTextChange={setText}
          onFilterChange={(name, value) => setFilters((prev) => ({ ...prev, [name]: value }))}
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
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar todo' }))

    expect(onReset).toHaveBeenCalledOnce()
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Limpiar todo' })).not.toBeInTheDocument()
  })

  test('no duplica el texto buscado como chip cuando solo hay búsqueda de texto', () => {
    renderForm('react')

    expect(screen.queryByRole('list', { name: 'Criterios activos' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Limpiar búsqueda' })).toBeInTheDocument()
  })

  test('enfoca el buscador al pulsar / fuera de campos editables', () => {
    const { input } = renderForm()
    expect(input).not.toHaveFocus()

    fireEvent.keyDown(window, { key: '/' })
    expect(input).toHaveFocus()
  })
})
