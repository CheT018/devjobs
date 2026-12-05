import type { ReactNode } from 'react'
import styles from './StatusState.module.css'

interface StatusStateProps {
  title?: string
  titleAs?: 'h1' | 'h2' | 'p'
  description?: ReactNode
  role?: 'alert' | 'status'
  variant?: 'page' | 'embedded'
  children?: ReactNode
  actions?: ReactNode
}

export function StatusState({
  title,
  titleAs = 'h2',
  description,
  role,
  variant = 'embedded',
  children,
  actions,
}: StatusStateProps) {
  const Heading = titleAs

  return (
    <div className={variant === 'page' ? styles.page : styles.embedded} role={role}>
      <div className={styles.inner}>
        {title && (
          <Heading className={titleAs === 'h1' ? styles.pageTitle : styles.title}>{title}</Heading>
        )}
        {description && <p className={styles.description}>{description}</p>}
        {children}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </div>
  )
}
