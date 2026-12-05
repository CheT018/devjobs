import { Link } from 'react-router'
import styles from './NotFound.module.css'

export default function NotFoundPage() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <title>Página no encontrada - DevJobs</title>

      <div className={styles.card}>
        <h1 className={styles.title}>Página no encontrada</h1>
        <p className={styles.lead}>
          La dirección que buscas no existe o ya no está disponible en DevJobs.
        </p>

        <div className={styles.actions}>
          <Link to="/search" className={styles.primaryLink}>
            Explorar empleos
          </Link>
          <Link to="/" className={styles.secondaryLink}>
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  )
}
