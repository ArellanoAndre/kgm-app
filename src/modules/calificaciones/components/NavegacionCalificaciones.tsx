import { NavLink } from 'react-router-dom'
import { RUTAS_APP } from '../../../rutas'
import '../styles/navegacion-calificaciones.css'

export default function NavegacionCalificaciones() {
  return (
    <nav
      className="nav-calificaciones"
      aria-label="Opciones de calificaciones"
    >
      <NavLink
        end
        to={RUTAS_APP.calificaciones.registrar}
        className={({ isActive }) =>
          `nav-calificaciones__opcion${isActive ? ' activa' : ''}`
        }
      >
        <svg width="19" height="19" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <rect x="4" y="4" width="16" height="17" rx="2" />
          <path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5" />
        </svg>
        Registrar calificaciones
      </NavLink>

      <NavLink
        end
        to={RUTAS_APP.calificaciones.consultaActualizacion}
        className={({ isActive }) =>
          `nav-calificaciones__opcion${isActive ? ' activa' : ''}`
        }
      >
        <svg width="19" height="19" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </svg>
        Consultar y actualizar
      </NavLink>
    </nav>
  )
}