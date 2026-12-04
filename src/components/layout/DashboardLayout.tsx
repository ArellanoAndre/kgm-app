import type { ReactNode } from 'react'
import BarraLateral from './BarraLateral'
import BarraSuperior from './BarraSuperior'
import type {
  ModuloId,
  OpcionGestionAcademicaId,
  OpcionUsuariosId,
} from './modulosBarraLateral'
import type { RolUsuarioApi } from '../../modules/usuarios/services/usuariosServicio'
import './DashboardLayout.css'

type PropiedadesDashboardLayout = {
  children: ReactNode
  rolUsuario: RolUsuarioApi | null
  moduloActivo: ModuloId
  alCambiarModulo: (modulo: ModuloId) => void
  opcionGestionAcademicaActiva: OpcionGestionAcademicaId | null
  alCambiarOpcionGestionAcademica: (opcion: OpcionGestionAcademicaId) => void
  opcionUsuariosActiva: OpcionUsuariosId | null
  alCambiarOpcionUsuarios: (opcion: OpcionUsuariosId) => void
  valorBusqueda: string
  alCambiarBusqueda: (valor: string) => void
  nombreUsuario: string
  inicialesUsuario: string
  fotoUsuario?: string
  notificacionesPendientes?: number
  alAbrirNotificaciones?: () => void
  alAbrirPerfil?: () => void
}

export default function DashboardLayout({
  children,
  rolUsuario,
  moduloActivo,
  alCambiarModulo,
  opcionGestionAcademicaActiva,
  alCambiarOpcionGestionAcademica,
  opcionUsuariosActiva,
  alCambiarOpcionUsuarios,
  valorBusqueda,
  alCambiarBusqueda,
  nombreUsuario,
  inicialesUsuario,
  fotoUsuario,
  notificacionesPendientes,
  alAbrirNotificaciones,
  alAbrirPerfil,
}: PropiedadesDashboardLayout) {
  return (
    <div className="dashboard-layout">
      <BarraLateral
        rolUsuario={rolUsuario}
        alCambiarModulo={alCambiarModulo}
        alCambiarOpcionGestionAcademica={alCambiarOpcionGestionAcademica}
        alCambiarOpcionUsuarios={alCambiarOpcionUsuarios}
        moduloActivo={moduloActivo}
        opcionGestionAcademicaActiva={opcionGestionAcademicaActiva}
        opcionUsuariosActiva={opcionUsuariosActiva}
      />
      <div className="dashboard-layout__contenedor-principal">
        <BarraSuperior
          alAbrirNotificaciones={alAbrirNotificaciones}
          alAbrirPerfil={alAbrirPerfil}
          alCambiarBusqueda={alCambiarBusqueda}
          fotoUsuario={fotoUsuario}
          inicialesUsuario={inicialesUsuario}
          nombreUsuario={nombreUsuario}
          notificacionesPendientes={notificacionesPendientes}
          valorBusqueda={valorBusqueda}
        />
        <main className="dashboard-layout__contenido">
          {children}
        </main>
      </div>
    </div>
  )
}
