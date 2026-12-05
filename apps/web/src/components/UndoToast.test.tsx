import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { useToastStore } from '../store/toastStore'
import { UndoToast } from './UndoToast'

describe('UndoToast', () => {
  beforeEach(() => {
    useToastStore.setState({ toast: null })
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
})
