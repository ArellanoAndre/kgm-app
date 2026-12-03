import { useCallback, useEffect, useState } from 'react'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useRoutes,
} from 'react-router-dom'
import DashboardLayout from './components/layout/DashboardLayout'
import DialogoPerfil from './components/layout/DialogoPerfil'
import type {
  ModuloId,
  OpcionAlumnosId,
  OpcionGestionAcademicaId,
  OpcionUsuariosId,
} from './components/layout/modulosBarraLateral'
import ExpedienteDigital from './modules/alumnos/pages/ExpedienteDigital'
import RegistrarTutor from './modules/alumnos/pages/RegistrarTutor'
import ConsultarAlumnos from './modules/alumnos/pages/ConsultarAlumnos'
import RegistrarAlumno from './modules/alumnos/pages/RegistrarAlumno'
import ConsultarDocentes from './modules/docentes/pages/ConsultarDocentes'
import AsignarAlumnoGrupo from './modules/gestion-academica/pages/AsignarAlumnoGrupo'
import { GestionCiclosEscolares } from './modules/gestion-academica/pages/GestionCiclosEscolares'
import { GestionGradosGrupos } from './modules/gestion-academica/pages/GestionGradosGrupos'
import { GestionMaterias } from './modules/gestion-academica/pages/GestionMaterias'
import { GestionAsignacionesAcademicas } from './modules/gestion-academica/pages/GestionAsignacionesAcademicas'
import RegistrarCalificaciones from './modules/calificaciones/pages/RegistrarCalificaciones'
import ReportesInicio from './modules/reportes/pages/ReportesInicio'
import ReporteCalificaciones from './modules/reportes/pages/ReporteCalificaciones'
import ControlAcceso from './modules/usuarios/pages/ControlAcceso'
import CrearUsuario from './modules/usuarios/pages/CrearUsuario'
import GestionRoles from './modules/usuarios/pages/GestionRoles'
import {
  cerrarSesionUsuario,
  iniciarSesionUsuario,
  obtenerSesionUsuario,
  restaurarSesionUsuario,
  type SesionUsuario,
} from './modules/usuarios/services/usuariosServicio'
import {
  estadoRuta,
  rutaModulo,
  rutaOpcionAlumnos,
  rutaOpcionGestionAcademica,
  rutaOpcionUsuarios,
  RUTAS_APP,
} from './rutas'
import './App.css'

function inicialesUsuario(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toLocaleUpperCase()
}

function RutaRegistrarTutor() {
  const navigate = useNavigate()
  const { alumnoId } = useParams()
  const id = Number(alumnoId)

  if (!Number.isSafeInteger(id) || id < 1) {
    return <Navigate replace to={RUTAS_APP.alumnos.seleccionarTutor} />
  }

  return (
    <RegistrarTutor
      alumnoId={id}
      onCancel={() => navigate(RUTAS_APP.alumnos.seleccionarTutor)}
    />
  )
}

function RutaExpedienteDigital() {
  const navigate = useNavigate()
  const { alumnoId } = useParams()
  const id = Number(alumnoId)

  if (!Number.isSafeInteger(id) || id < 1) {
    return <Navigate replace to={RUTAS_APP.alumnos.seleccionarExpediente} />
  }

  return (
    <ExpedienteDigital
      alumnoId={id}
      onVolver={() => navigate(RUTAS_APP.alumnos.seleccionarExpediente)}
    />
  )
}

function PaginaNoEncontrada() {
  return (
    <section className="area-prueba" aria-labelledby="pagina-no-encontrada">
      <div className="area-prueba__tarjeta">
        <p className="area-prueba__etiqueta">Página no encontrada</p>
        <h1 id="pagina-no-encontrada">No encontramos esa sección</h1>
        <p>La dirección puede haber cambiado o no estar disponible.</p>
        <Link to={RUTAS_APP.inicio}>Volver al inicio</Link>
      </div>
    </section>
  )
}

export function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const rutaActual = estadoRuta(location.pathname)
  const [sesion, setSesion] = useState<SesionUsuario | null>(
    obtenerSesionUsuario(),
  )
  const [restaurandoSesion, setRestaurandoSesion] = useState(
    () => obtenerSesionUsuario() === null,
  )
  const [perfilAbierto, setPerfilAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    let vigente = true
    restaurarSesionUsuario()
      .then((usuario) => {
        if (vigente) setSesion(usuario)
      })
      .finally(() => {
        if (vigente) setRestaurandoSesion(false)
      })

    return () => {
      vigente = false
    }
  }, [])

  async function iniciarSesion(email: string, password: string) {
    setSesion(await iniciarSesionUsuario(email, password))
  }

  async function cerrarSesion() {
    await cerrarSesionUsuario()
    setSesion(null)
  }

  function cambiarModulo(modulo: ModuloId) {
    navigate(rutaModulo(modulo))
  }

  function cambiarOpcionAlumnos(opcion: OpcionAlumnosId) {
    navigate(rutaOpcionAlumnos(opcion))
  }

  function cambiarOpcionGestionAcademica(
    opcion: OpcionGestionAcademicaId,
  ) {
    navigate(rutaOpcionGestionAcademica(opcion))
  }

  function cambiarOpcionUsuarios(opcion: OpcionUsuariosId) {
    navigate(rutaOpcionUsuarios(opcion))
  }

  const invalidarSesion = useCallback(() => {
    setSesion(null)
    setPerfilAbierto(true)
  }, [])

  const contenido = useRoutes([
    {
      path: RUTAS_APP.inicio,
      element: (
        <Navigate replace to={RUTAS_APP.gestionAcademica.gradosGrupos} />
      ),
    },
    {
      path: '/alumnos',
      element: (
        <ConsultarAlumnos
          modo="consulta"
          alNuevoAlumno={() => navigate(RUTAS_APP.alumnos.registrar)}
          alRegistrarTutor={(alumno) =>
            navigate(RUTAS_APP.alumnos.registrarTutor(alumno.id))
          }
          alAbrirExpediente={(alumno) =>
            navigate(RUTAS_APP.alumnos.expediente(alumno.id))
          }
        />
      ),
    },
    {
      path: RUTAS_APP.alumnos.registrar,
      element: (
        <RegistrarAlumno
          alVolver={() => navigate(RUTAS_APP.alumnos.consulta)}
        />
      ),
    },
    {
      path: RUTAS_APP.alumnos.editar,
      element: <ConsultarAlumnos modo="editar" />,
    },
    {
      path: RUTAS_APP.alumnos.seleccionarTutor,
      element: (
        <ConsultarAlumnos
          modo="tutor"
          alRegistrarTutor={(alumno) =>
            navigate(RUTAS_APP.alumnos.registrarTutor(alumno.id))
          }
        />
      ),
    },
    {
      path: RUTAS_APP.alumnos.seleccionarExpediente,
      element: (
        <ConsultarAlumnos
          modo="expediente"
          alAbrirExpediente={(alumno) =>
            navigate(RUTAS_APP.alumnos.expediente(alumno.id))
          }
        />
      ),
    },
    {
      path: '/alumnos/:alumnoId/tutores/nuevo',
      element: <RutaRegistrarTutor />,
    },
    {
      path: '/alumnos/:alumnoId/expediente-digital',
      element: <RutaExpedienteDigital />,
    },
    {
      path: '/gestion-academica',
      element: (
        <Navigate
          replace
          to={RUTAS_APP.gestionAcademica.gradosGrupos}
        />
      ),
    },
    {
      path: RUTAS_APP.gestionAcademica.ciclosEscolares,
      element: <GestionCiclosEscolares />,
    },
    {
      path: RUTAS_APP.gestionAcademica.gradosGrupos,
      element: <GestionGradosGrupos />,
    },
    {
      path: RUTAS_APP.gestionAcademica.materias,
      element: <GestionMaterias />,
    },
    {
      path: RUTAS_APP.gestionAcademica.asignarAlumnoGrupo,
      element: <AsignarAlumnoGrupo />,
    },
    {
      path: RUTAS_APP.gestionAcademica.asignarDocenteGrupoMateria,
      element: <GestionAsignacionesAcademicas />,
    },
    {
      path: RUTAS_APP.docentes,
      element: (
        <ConsultarDocentes
          alLimpiarBusquedaGlobal={() => setBusqueda('')}
          busquedaGlobal={busqueda}
        />
      ),
    },
    {
      path: '/calificaciones',
      element: <Navigate replace to={RUTAS_APP.calificaciones.registrar} />,
    },
    {
      path: RUTAS_APP.calificaciones.registrar,
      element: <RegistrarCalificaciones />,
    },
    {
      path: RUTAS_APP.reportes.inicio,
      element: (
        <ReportesInicio
          alAbrirCalificaciones={() =>
            navigate(RUTAS_APP.reportes.calificaciones)
          }
        />
      ),
    },
    {
      path: RUTAS_APP.reportes.calificaciones,
      element: (
        <ReporteCalificaciones
          alVolver={() => navigate(RUTAS_APP.reportes.inicio)}
        />
      ),
    },
    {
      path: '/usuarios',
      element: <Navigate replace to={RUTAS_APP.usuarios.controlAcceso} />,
    },
    {
      path: RUTAS_APP.usuarios.controlAcceso,
      element: <ControlAcceso />,
    },
    {
      path: RUTAS_APP.usuarios.crear,
      element: (
        <CrearUsuario
          alSesionExpirada={invalidarSesion}
          restaurandoSesion={restaurandoSesion}
          sesion={sesion}
        />
      ),
    },
    {
      path: RUTAS_APP.usuarios.roles,
      element: (
        <GestionRoles
          alSesionExpirada={invalidarSesion}
          restaurandoSesion={restaurandoSesion}
          sesion={sesion}
        />
      ),
    },
    {
      path: '*',
      element: <PaginaNoEncontrada />,
    },
  ])

  return (
    <>
      <DashboardLayout
        alAbrirPerfil={() => setPerfilAbierto(true)}
        alCambiarBusqueda={setBusqueda}
        alCambiarModulo={cambiarModulo}
        alCambiarOpcionAlumnos={cambiarOpcionAlumnos}
        alCambiarOpcionGestionAcademica={cambiarOpcionGestionAcademica}
        alCambiarOpcionUsuarios={cambiarOpcionUsuarios}
        fotoUsuario={sesion?.foto ?? undefined}
        inicialesUsuario={sesion ? inicialesUsuario(sesion.nombre) : ''}
        moduloActivo={rutaActual.modulo}
        nombreUsuario={sesion?.nombre ?? ''}
        notificacionesPendientes={3}
        opcionAlumnosActiva={rutaActual.opcionAlumnos}
        opcionGestionAcademicaActiva={rutaActual.opcionGestionAcademica}
        opcionUsuariosActiva={rutaActual.opcionUsuarios}
        valorBusqueda={busqueda}
      >
        {contenido}
      </DashboardLayout>
      <DialogoPerfil
        abierto={perfilAbierto}
        alCerrar={() => setPerfilAbierto(false)}
        alCerrarSesion={cerrarSesion}
        alIniciarSesion={iniciarSesion}
        sesion={sesion}
      />
    </>
  )
}

export default App