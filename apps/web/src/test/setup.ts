import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import { clearAsyncCache } from '../hooks/useAsync'

afterEach(() => {
  cleanup()
  localStorage.clear()
  clearAsyncCache()
})
