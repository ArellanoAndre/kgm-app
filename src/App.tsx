import { useCallback, useEffect, useState } from 'react'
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
import ConsultarAlumnos, { type ModoPaginaAlumnos } from './modules/alumnos/pages/ConsultarAlumnos'
import RegistrarAlumno from './modules/alumnos/pages/RegistrarAlumno'
import ConsultarDocentes from './modules/docentes/pages/ConsultarDocentes'
import AsignarAlumnoGrupo from './modules/gestion-academica/pages/AsignarAlumnoGrupo'
import { GestionCiclosEscolares } from './modules/gestion-academica/pages/GestionCiclosEscolares'
import { GestionGradosGrupos } from './modules/gestion-academica/pages/GestionGradosGrupos'
import { GestionMaterias } from './modules/gestion-academica/pages/GestionMaterias'
import { GestionAsignacionesAcademicas } from './modules/gestion-academica/pages/GestionAsignacionesAcademicas'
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
import './App.css'

type VistaReportes = 'inicio' | 'calificaciones'

function modoPaginaAlumnos(opcion: OpcionAlumnosId | null): ModoPaginaAlumnos {
  if (opcion === 'editar-alumno') return 'editar'
  if (opcion === 'registrar-tutor') return 'tutor'
  if (opcion === 'expediente-digital') return 'expediente'
  return 'consulta'
}

function inicialesUsuario(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toLocaleUpperCase()
}

export function App() {
  const [sesion, setSesion] = useState<SesionUsuario | null>(
    obtenerSesionUsuario(),
  )
  const [restaurandoSesion, setRestaurandoSesion] = useState(
    () => obtenerSesionUsuario() === null,
  )
  const [perfilAbierto, setPerfilAbierto] = useState(false)
  const [moduloActivo, setModuloActivo] =
    useState<ModuloId>('gestion-academica')

  const [opcionAlumnos, setOpcionAlumnos] =
    useState<OpcionAlumnosId | null>(null)

  const [opcionGestionAcademica, setOpcionGestionAcademica] =
    useState<OpcionGestionAcademicaId | null>('grados-grupos')
  const [opcionUsuarios, setOpcionUsuarios] =
    useState<OpcionUsuariosId | null>(null)

  const [busqueda, setBusqueda] = useState('')
  const [vistaReportes, setVistaReportes] =
    useState<VistaReportes>('inicio')
  const [registrandoTutor, setRegistrandoTutor] = useState(false)
  const [alumnoTutorId, setAlumnoTutorId] = useState<number | null>(null)
  const [mostrandoExpediente, setMostrandoExpediente] = useState(false)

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

  const invalidarSesion = useCallback(() => {
    setSesion(null)
    setPerfilAbierto(true)
  }, [])

  function cambiarModulo(modulo: ModuloId) {
    setModuloActivo(modulo)
    setOpcionAlumnos(null)
    setOpcionGestionAcademica(null)
    setOpcionUsuarios(null)
    setRegistrandoTutor(false)
    setAlumnoTutorId(null)
    setMostrandoExpediente(false)

    if (modulo === 'reportes') {
      setVistaReportes('inicio')
    }
  }

  function cambiarOpcionAlumnos(opcion: OpcionAlumnosId) {
    setOpcionAlumnos(opcion)
    setRegistrandoTutor(false)
    setAlumnoTutorId(null)
    setMostrandoExpediente(false)
  }

  return (
    <>
      <DashboardLayout
        alAbrirPerfil={() => setPerfilAbierto(true)}
        alCambiarBusqueda={setBusqueda}
        alCambiarModulo={cambiarModulo}
        alCambiarOpcionAlumnos={cambiarOpcionAlumnos}
        alCambiarOpcionGestionAcademica={setOpcionGestionAcademica}
        alCambiarOpcionUsuarios={setOpcionUsuarios}
        fotoUsuario={sesion?.foto ?? undefined}
        inicialesUsuario={sesion ? inicialesUsuario(sesion.nombre) : ''}
        moduloActivo={moduloActivo}
        nombreUsuario={sesion?.nombre ?? ''}
        notificacionesPendientes={3}
        opcionAlumnosActiva={opcionAlumnos}
        opcionGestionAcademicaActiva={opcionGestionAcademica}
        opcionUsuariosActiva={opcionUsuarios}
        valorBusqueda={busqueda}
      >
        {moduloActivo === 'usuarios' ? (
          opcionUsuarios === 'crear-usuario' ? (
            <CrearUsuario
              alSesionExpirada={invalidarSesion}
              restaurandoSesion={restaurandoSesion}
              sesion={sesion}
            />
          ) : opcionUsuarios === 'gestion-roles' ? (
            <GestionRoles />
          ) : (
            <ControlAcceso />
          )
        ) : moduloActivo === 'docentes' ? (
          <ConsultarDocentes
            alLimpiarBusquedaGlobal={() => setBusqueda('')}
            busquedaGlobal={busqueda}
          />
        ) : moduloActivo === 'alumnos' ? (
          mostrandoExpediente ? (
            <ExpedienteDigital
              alumnoId={alumnoTutorId ?? 1}
              onVolver={() => setMostrandoExpediente(false)}
            />
          ) : registrandoTutor && alumnoTutorId !== null ? (
            <RegistrarTutor
              alumnoId={alumnoTutorId}
              onCancel={() => setRegistrandoTutor(false)}
            />
          ) : opcionAlumnos === 'registrar-alumno' ? (
            <RegistrarAlumno
              alVolver={() => setOpcionAlumnos('consultar-alumnos')}
            />
          ) : (
            <ConsultarAlumnos
              modo={modoPaginaAlumnos(opcionAlumnos)}
              alNuevoAlumno={() => setOpcionAlumnos('registrar-alumno')}
              alRegistrarTutor={(alumno) => {
                setAlumnoTutorId(alumno.id)
                setRegistrandoTutor(true)
              }}
              alAbrirExpediente={(alumno) => {
                setAlumnoTutorId(alumno.id)
                setMostrandoExpediente(true)
              }}
            />
          )
        ) : moduloActivo === 'reportes' &&
          vistaReportes === 'calificaciones' ? (
          <ReporteCalificaciones
            alVolver={() => setVistaReportes('inicio')}
          />
        ) : moduloActivo === 'reportes' ? (
          <ReportesInicio
            alAbrirCalificaciones={() =>
              setVistaReportes('calificaciones')
            }
          />
        ) : moduloActivo === 'gestion-academica' &&
          opcionGestionAcademica === 'asignar-alumno-grupo' ? (
          <AsignarAlumnoGrupo />
        ) : moduloActivo === 'gestion-academica' &&
          opcionGestionAcademica === 'ciclos-escolares' ? (
          <GestionCiclosEscolares />
        ) : moduloActivo === 'gestion-academica' &&
          opcionGestionAcademica === 'grados-grupos' ? (
          <GestionGradosGrupos />
        ) : moduloActivo === 'gestion-academica' &&
          opcionGestionAcademica === 'materias' ? (
          <GestionMaterias />
        ) : moduloActivo === 'gestion-academica' &&
          opcionGestionAcademica === 'asignar-docente-grupo-materia' ? (
          <GestionAsignacionesAcademicas />
        ) : moduloActivo === 'gestion-academica' &&
          opcionGestionAcademica ? (
          <section
            className="area-prueba"
            aria-labelledby="opcion-gestion-academica"
          >
            <div className="area-prueba__tarjeta">
              <p className="area-prueba__etiqueta">
                Gestión académica
              </p>
              <h1 id="opcion-gestion-academica">
                {{
                  'ciclos-escolares': 'Ciclos escolares',
                  'grados-grupos': 'Grados y grupos',
                  materias: 'Materias',
                  'asignar-alumno-grupo': 'Asignar alumno a grupo',
                  'asignar-docente-grupo-materia':
                    'Asignar docente a grupo y materia',
                }[opcionGestionAcademica]}
              </h1>
              <p>
                Esta pantalla se implementará en el módulo de
                Gestión académica.
              </p>
            </div>
          </section>
        ) : (
          <section
            className="area-prueba"
            aria-labelledby="modulo-seleccionado"
          >
            <div className="area-prueba__tarjeta">
              <p className="area-prueba__etiqueta">
                Módulo seleccionado
              </p>
              <h1 id="modulo-seleccionado">
                {moduloActivo === 'gestion-academica'
                  ? 'Gestión académica'
                  : 'Módulo seleccionado'}
              </h1>
              <p>
                Esta pantalla se implementará en el módulo
                correspondiente.
              </p>
            </div>
          </section>
        )}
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