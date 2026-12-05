import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useToastStore } from '../store/toastStore'
import { UndoToast } from './UndoToast'

describe('UndoToast', () => {
  beforeEach(() => {
    useToastStore.setState({ toast: null })
  })

  test('mantiene montada la región aria-live antes de recibir avisos', () => {
    const { container } = render(<UndoToast />)
    expect(container.querySelector('[aria-live="polite"]')).toBeInTheDocument()
  })

  test('muestra el aviso y permite deshacer la acción', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    render(<UndoToast />)

    act(() => {
      useToastStore.getState().show({
        message: 'Candidatura retirada.',
        undoLabel: 'Deshacer',
        onUndo,
      })
    })

    expect(screen.getByText('Candidatura retirada.')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Deshacer' }))

    expect(onUndo).toHaveBeenCalledOnce()
    expect(screen.queryByText('Candidatura retirada.')).not.toBeInTheDocument()
  })

  test('se cierra al pulsar Escape', async () => {
    const user = userEvent.setup()
    render(<UndoToast />)

    act(() => {
      useToastStore.getState().show({ message: 'Oferta quitada de favoritos.' })
    })

    expect(screen.getByText('Oferta quitada de favoritos.')).toBeVisible()

    await user.keyboard('{Escape}')

    expect(screen.queryByText('Oferta quitada de favoritos.')).not.toBeInTheDocument()
  })

  test('permite deshacer con Ctrl+Z mientras el aviso está visible', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    render(<UndoToast />)

    act(() => {
      useToastStore.getState().show({
        message: 'Candidatura retirada.',
        undoLabel: 'Deshacer',
        onUndo,
      })
    })

    await user.keyboard('{Control>}z{/Control}')

    expect(onUndo).toHaveBeenCalledOnce()
    expect(screen.queryByText('Candidatura retirada.')).not.toBeInTheDocument()
  })

  test('anuncia los atajos en la región aria-live y permite enfocar con F6 restaurando foco al cerrar', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    render(
      <>
        <button type="button">Origen</button>
        <UndoToast />
      </>,
    )

    const trigger = screen.getByRole('button', { name: 'Origen' })
    trigger.focus()

    act(() => {
      useToastStore.getState().show({
        message: 'Candidatura retirada.',
        undoLabel: 'Deshacer',
        onUndo,
      })
    })

    const liveRegion = document.querySelector('[aria-live="polite"]')
    expect(liveRegion).toHaveTextContent(/Control más Z.*F6/)

    await user.keyboard('{F6}')
    expect(screen.getByRole('button', { name: 'Deshacer' })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByText('Candidatura retirada.')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  test('mantiene abiertos los avisos con Deshacer durante 9 segundos', () => {
    vi.useFakeTimers()
    try {
      render(<UndoToast />)

      act(() => {
        useToastStore.getState().show({
          message: 'Candidatura retirada.',
          undoLabel: 'Deshacer',
          onUndo: vi.fn(),
        })
      })

      act(() => {
        vi.advanceTimersByTime(8999)
      })
      expect(screen.getByText('Candidatura retirada.')).toBeVisible()

      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(screen.queryByText('Candidatura retirada.')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  test('pausa el cierre automático mientras el usuario pasa el puntero por encima', () => {
    vi.useFakeTimers()
    try {
      render(<UndoToast />)

      act(() => {
        useToastStore.getState().show({ message: 'Candidatura guardada en este navegador.' })
      })

      const toastEl = screen.getByText('Candidatura guardada en este navegador.').parentElement!
      act(() => {
        toastEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
      })

      act(() => {
        vi.advanceTimersByTime(10000)
      })
      expect(screen.getByText('Candidatura guardada en este navegador.')).toBeVisible()

      act(() => {
        toastEl.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))
      })

      act(() => {
        vi.advanceTimersByTime(6000)
      })
      expect(
        screen.queryByText('Candidatura guardada en este navegador.'),
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})
