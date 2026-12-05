import styles from './PageLoader.module.css'

export function PageLoader() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.container} role="status">
      <div className={styles.spinner} aria-hidden="true" />
      <p className={styles.text}>Cargando contenido...</p>
    </main>
  )
}
