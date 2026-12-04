import NavegacionCalificaciones from './modules/calificaciones/components/NavegacionCalificaciones'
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
  OpcionGestionAcademicaId,
  OpcionUsuariosId,
} from './components/layout/modulosBarraLateral'
import { modulosPermitidosParaRol } from './components/layout/modulosBarraLateral'
import ExpedienteDigital from './modules/alumnos/pages/ExpedienteDigital'
import VerKardex from './modules/kardex/pages/VerKardex'
import RegistrarTutor from './modules/alumnos/pages/RegistrarTutor'
import ConsultarAlumnos from './modules/alumnos/pages/ConsultarAlumnos'
import RegistrarAlumno from './modules/alumnos/pages/RegistrarAlumno'
import ConsultarDocentes from './modules/docentes/pages/ConsultarDocentes'
import ConsultarActualizarCalificaciones from './modules/calificaciones/pages/ConsultarActualizarCalificaciones'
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

function RutaKardex() {
  const navigate = useNavigate()
  const location = useLocation()
  const { alumnoId } = useParams()
  const id = Number(alumnoId)

  if (!Number.isSafeInteger(id) || id < 1) {
    return <Navigate replace to={RUTAS_APP.alumnos.consulta} />
  }

  return (
    <VerKardex
      alumnoId={id}
      alVolver={() =>
        navigate(RUTAS_APP.alumnos.consulta, { state: location.state })
      }
    />
  )
}

function RutaRegistrarTutor() {
  const navigate = useNavigate()
  const { alumnoId } = useParams()
  const id = Number(alumnoId)

  if (!Number.isSafeInteger(id) || id < 1) {
    return <Navigate replace to={RUTAS_APP.alumnos.consulta} />
  }

  return (
    <RegistrarTutor
      alumnoId={id}
      onCancel={() => navigate(RUTAS_APP.alumnos.consulta)}
    />
  )
}

function RutaExpedienteDigital() {
  const navigate = useNavigate()
  const { alumnoId } = useParams()
  const id = Number(alumnoId)

  if (!Number.isSafeInteger(id) || id < 1) {
    return <Navigate replace to={RUTAS_APP.alumnos.consulta} />
  }

  return (
    <ExpedienteDigital
      alumnoId={id}
      onVolver={() => navigate(RUTAS_APP.alumnos.consulta)}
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

function PaginaAcceso({
  titulo,
  mensaje,
  textoAccion,
  alAccionar,
}: {
  titulo: string
  mensaje: string
  textoAccion?: string
  alAccionar?: () => void
}) {
  return (
    <section className="area-prueba" aria-labelledby="pagina-acceso-titulo">
      <div className="area-prueba__tarjeta">
        <p className="area-prueba__etiqueta">Acceso al sistema</p>
        <h1 id="pagina-acceso-titulo">{titulo}</h1>
        <p>{mensaje}</p>
        {textoAccion && alAccionar && (
          <button
            className="area-prueba__accion"
            type="button"
            onClick={alAccionar}
          >
            {textoAccion}
          </button>
        )}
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

  function cambiarOpcionGestionAcademica(
    opcion: OpcionGestionAcademicaId,
  ) {
    navigate(rutaOpcionGestionAcademica(opcion))
  }

  function cambiarOpcionUsuarios(opcion: OpcionUsuariosId) {
    navigate(rutaOpcionUsuarios(opcion))
  }

  function renderHistorial() {
    return <RutaKardex />
  }

  const invalidarSesion = useCallback(() => {
    setSesion(null)
    setPerfilAbierto(true)
  }, [setPerfilAbierto])
  const modulosPermitidos = modulosPermitidosParaRol(sesion?.rol ?? null)
  const rutaInicio =
    sesion?.rol === 'ADMINISTRADOR'
      ? RUTAS_APP.alumnos.consulta
      : sesion?.rol === 'DOCENTE'
        ? RUTAS_APP.calificaciones.consultaActualizacion
        : sesion?.rol === 'TUTOR'
          ? RUTAS_APP.alumnos.consulta
        : null

  const contenido = useRoutes([
    {
      path: RUTAS_APP.inicio,
      element: rutaInicio ? <Navigate replace to={rutaInicio} /> : null,
    },
    {
      path: '/alumnos',
      element: (
        <ConsultarAlumnos
          alNuevoAlumno={() => navigate(RUTAS_APP.alumnos.registrar)}
          alRegistrarTutor={(alumno) =>
            navigate(RUTAS_APP.alumnos.registrarTutor(alumno.id))
          }
          alAbrirExpediente={(alumno) =>
            navigate(RUTAS_APP.alumnos.expediente(alumno.id))
          }
          alAbrirKardex={(alumno) =>
            navigate(RUTAS_APP.alumnos.kardex(alumno.id), {
              state: { alumnoHistorialParaEnfocar: alumno.id },
            })
          }
          alumnoHistorialParaEnfocar={
            (location.state as { alumnoHistorialParaEnfocar?: number } | null)
              ?.alumnoHistorialParaEnfocar ?? null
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
      path: '/alumnos/:alumnoId/tutores/nuevo',
      element: <RutaRegistrarTutor />,
    },
    {
      path: '/alumnos/:alumnoId/expediente-digital',
      element: <RutaExpedienteDigital />,
    },
    {
      path: '/alumnos/:alumnoId/kardex',
      element: renderHistorial(),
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
      element: <Navigate replace to={RUTAS_APP.calificaciones.consultaActualizacion} />,
    },
    {
      path: RUTAS_APP.calificaciones.registrar,
      element: (
        <>
          <NavegacionCalificaciones />
          <RegistrarCalificaciones />
        </>
      ),
    },
    {
      path: RUTAS_APP.calificaciones.consultaActualizacion,
      element: (
        <>
          <NavegacionCalificaciones />
          <ConsultarActualizarCalificaciones />
        </>
      ),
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
  const contenidoProtegido =
    restaurandoSesion ? (
      <p role="status">Comprobando tu sesión...</p>
    ) : location.pathname === RUTAS_APP.inicio ? (
      sesion && rutaInicio ? (
        contenido
      ) : sesion ? (
        <PaginaAcceso
          titulo="No hay módulos disponibles"
          mensaje="Tu rol todavía no tiene módulos habilitados. Consulta con un administrador."
          textoAccion="Abrir perfil"
          alAccionar={() => setPerfilAbierto(true)}
        />
      ) : (
        <PaginaAcceso
          titulo="Inicia sesión para continuar"
          mensaje="Inicia sesión para ver los módulos disponibles para tu cuenta."
          textoAccion="Iniciar sesión"
          alAccionar={() => setPerfilAbierto(true)}
        />
      )
    ) : !sesion ? (
      <PaginaAcceso
        titulo="Inicia sesión para continuar"
        mensaje="Esta sección requiere una cuenta. Inicia sesión para consultar los módulos disponibles."
        textoAccion="Iniciar sesión"
        alAccionar={() => setPerfilAbierto(true)}
      />
    ) : !modulosPermitidos.includes(rutaActual.modulo) ? (
      <PaginaAcceso
        titulo="No tienes permiso para ver esta sección"
        mensaje="La sección solicitada no está habilitada para tu rol."
      />
    ) : (
      contenido
    )

  return (
    <>
      <DashboardLayout
        alAbrirPerfil={() => setPerfilAbierto(true)}
        alCambiarBusqueda={setBusqueda}
        alCambiarModulo={cambiarModulo}
        alCambiarOpcionGestionAcademica={cambiarOpcionGestionAcademica}
        alCambiarOpcionUsuarios={cambiarOpcionUsuarios}
        fotoUsuario={sesion?.foto ?? undefined}
        inicialesUsuario={sesion ? inicialesUsuario(sesion.nombre) : ''}
        moduloActivo={rutaActual.modulo}
        nombreUsuario={sesion?.nombre ?? ''}
        notificacionesPendientes={3}
        opcionGestionAcademicaActiva={rutaActual.opcionGestionAcademica}
        opcionUsuariosActiva={rutaActual.opcionUsuarios}
        rolUsuario={sesion?.rol ?? null}
        valorBusqueda={busqueda}
      >
        {contenidoProtegido}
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