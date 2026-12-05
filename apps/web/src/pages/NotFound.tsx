import { Link } from 'react-router'
import { StatusState } from '../components/StatusState'
import statusStyles from '../components/StatusState.module.css'
import styles from './NotFound.module.css'

export default function NotFoundPage() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <title>Página no encontrada - DevJobs</title>

      <StatusState
        variant="page"
        title="Página no encontrada"
        titleAs="h1"
        description="La dirección que buscas no existe o ya no está disponible en DevJobs."
        actions={
          <>
            <Link to="/search" className={statusStyles.primaryLink}>
              Explorar empleos
            </Link>
            <Link to="/" className={statusStyles.secondaryLink}>
              Volver al inicio
            </Link>
          </>
        }
      />
    </main>
  )
}
