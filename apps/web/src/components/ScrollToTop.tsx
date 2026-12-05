import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'

// Reinicia el scroll al cambiar de ruta o de página (salvo al navegar atrás/adelante con POP)
export function ScrollToTop() {
  const { pathname, search, hash } = useLocation()
  const navigationType = useNavigationType()
  const page = new URLSearchParams(search).get('page') ?? ''
  const previousRef = useRef({ pathname, page })

  useEffect(() => {
    const previous = previousRef.current
    const pathnameChanged = previous.pathname !== pathname
    const pageChanged = previous.page !== page
    previousRef.current = { pathname, page }

    if (hash || navigationType === 'POP') return
    if (!pathnameChanged && !pageChanged) return

    if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [pathname, page, hash, navigationType])

  return null
}
