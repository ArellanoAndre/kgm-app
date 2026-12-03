import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MODULOS_BARRA_LATERAL,
  OPCIONES_ALUMNOS,
  OPCIONES_GESTION_ACADEMICA,
  OPCIONES_USUARIOS,
  modulosPermitidosParaRol,
  type ModuloId,
  type OpcionAlumnosId,
  type OpcionGestionAcademicaId,
  type OpcionUsuariosId,
} from './modulosBarraLateral'
import type { RolUsuarioApi } from '../../modules/usuarios/services/usuariosServicio'
import './BarraLateral.css'

type PropiedadesBarraLateral = {
  rolUsuario: RolUsuarioApi | null
  moduloActivo: ModuloId
  alCambiarModulo: (modulo: ModuloId) => void
  opcionAlumnosActiva: OpcionAlumnosId | null
  alCambiarOpcionAlumnos: (opcion: OpcionAlumnosId) => void
  opcionGestionAcademicaActiva: OpcionGestionAcademicaId | null
  alCambiarOpcionGestionAcademica: (opcion: OpcionGestionAcademicaId) => void
  opcionUsuariosActiva: OpcionUsuariosId | null
  alCambiarOpcionUsuarios: (opcion: OpcionUsuariosId) => void
}

function IconoModulo({ nombre }: { nombre: (typeof MODULOS_BARRA_LATERAL)[number]['icono'] }) {
  const trazos = {
    usuarios: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
    usuario: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),
    calificaciones: (
      <>
        <path d="M5 20V10M12 20V4M19 20v-7" />
      </>
    ),
    grafica: (
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </>
    ),
  }

  return (
    <svg
      aria-hidden="true"
      className="barra-lateral__icono-modulo"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {trazos[nombre]}
    </svg>
  )
}

function FlechaSubmenu({ abierta }: { abierta: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`barra-lateral__flecha${abierta ? ' barra-lateral__flecha--abierta' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

function BarraLateral({
  rolUsuario,
  moduloActivo,
  alCambiarModulo,
  opcionAlumnosActiva,
  alCambiarOpcionAlumnos,
  opcionGestionAcademicaActiva,
  alCambiarOpcionGestionAcademica,
  opcionUsuariosActiva,
  alCambiarOpcionUsuarios,
}: PropiedadesBarraLateral) {
  const modulosPermitidos = modulosPermitidosParaRol(rolUsuario)
  const [alumnosAbierto, setAlumnosAbierto] = useState(
    moduloActivo === 'alumnos' || opcionAlumnosActiva !== null,
  )
  const [gestionAcademicaAbierta, setGestionAcademicaAbierta] = useState(
    moduloActivo === 'gestion-academica' || opcionGestionAcademicaActiva !== null,
  )
  const [usuariosAbierto, setUsuariosAbierto] = useState(
    moduloActivo === 'usuarios' || opcionUsuariosActiva !== null,
  )

  const haySubmenuAbierto =
    alumnosAbierto || gestionAcademicaAbierta || usuariosAbierto

  return (
    <aside
      className={`barra-lateral${haySubmenuAbierto ? ' barra-lateral--submenu-abierto' : ''}`}
    >
      <Link aria-label="Escuela, inicio" className="barra-lateral__marca" to="/">
        <span aria-hidden="true" className="barra-lateral__icono-marca">
          <svg fill="none" viewBox="0 0 24 24">
            <path
              d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5v-16Z"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
            <path d="M5 6v15M9 7h7M9 11h7" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </span>
        <span className="barra-lateral__nombre-marca">Escuela</span>
      </Link>

      <nav aria-label="Módulos" className="barra-lateral__navegacion">
        <p className="barra-lateral__etiqueta-seccion">Módulos</p>
        <ul className="barra-lateral__lista-modulos">
          {MODULOS_BARRA_LATERAL.filter((modulo) =>
            modulosPermitidos.includes(modulo.id),
          ).map((modulo) => {
            const esAlumnos = modulo.id === 'alumnos'
            const esGestionAcademica = modulo.id === 'gestion-academica'
            const esUsuarios = modulo.id === 'usuarios'
            const tieneSubmenu = esAlumnos || esGestionAcademica || esUsuarios
            const submenuAbierto = esAlumnos
              ? alumnosAbierto
              : esGestionAcademica
                ? gestionAcademicaAbierta
                : esUsuarios
                  ? usuariosAbierto
                  : false
            const opcionActiva = esAlumnos
              ? opcionAlumnosActiva
              : esGestionAcademica
                ? opcionGestionAcademicaActiva
                : esUsuarios
                  ? opcionUsuariosActiva
                  : null

            return (
              <li key={modulo.id}>
                <button
                  aria-current={
                    moduloActivo === modulo.id && opcionActiva === null
                      ? 'page'
                      : undefined
                  }
                  aria-expanded={tieneSubmenu ? submenuAbierto : undefined}
                  className={`barra-lateral__modulo${moduloActivo === modulo.id ? ' barra-lateral__modulo--activo' : ''}`}
                  onClick={() => {
                    if (esAlumnos) {
                      alCambiarModulo('alumnos')
                      setAlumnosAbierto((abierta) => !abierta)
                      setGestionAcademicaAbierta(false)
                      setUsuariosAbierto(false)
                      return
                    }

                    if (esGestionAcademica) {
                      alCambiarModulo('gestion-academica')
                      setGestionAcademicaAbierta((abierta) => !abierta)
                      setAlumnosAbierto(false)
                      setUsuariosAbierto(false)
                      return
                    }

                    if (esUsuarios) {
                      alCambiarModulo('usuarios')
                      setUsuariosAbierto((abierta) => !abierta)
                      setAlumnosAbierto(false)
                      setGestionAcademicaAbierta(false)
                      return
                    }

                    setAlumnosAbierto(false)
                    setGestionAcademicaAbierta(false)
                    setUsuariosAbierto(false)
                    alCambiarModulo(modulo.id)
                  }}
                  title={modulo.nombre}
                  type="button"
                >
                  <IconoModulo nombre={modulo.icono} />
                  <span>{modulo.nombre}</span>
                  {tieneSubmenu && <FlechaSubmenu abierta={submenuAbierto} />}
                </button>

                {esAlumnos && alumnosAbierto && (
                  <ul
                    aria-label="Opciones de Alumnos"
                    className="barra-lateral__lista-opciones"
                  >
                    {OPCIONES_ALUMNOS.map((opcion) => (
                      <li key={opcion.id}>
                        <button
                          aria-current={
                            opcionAlumnosActiva === opcion.id ? 'page' : undefined
                          }
                          className={`barra-lateral__opcion${opcionAlumnosActiva === opcion.id ? ' barra-lateral__opcion--activa' : ''}`}
                          onClick={() => {
                            alCambiarOpcionAlumnos(opcion.id)
                          }}
                          type="button"
                        >
                          {opcion.nombre}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {esGestionAcademica && gestionAcademicaAbierta && (
                  <ul
                    aria-label="Opciones de Gestión académica"
                    className="barra-lateral__lista-opciones"
                  >
                    {OPCIONES_GESTION_ACADEMICA.map((opcion) => (
                      <li key={opcion.id}>
                        <button
                          aria-current={
                            opcionGestionAcademicaActiva === opcion.id
                              ? 'page'
                              : undefined
                          }
                          className={`barra-lateral__opcion${opcionGestionAcademicaActiva === opcion.id ? ' barra-lateral__opcion--activa' : ''}`}
                          onClick={() => {
                            alCambiarOpcionGestionAcademica(opcion.id)
                          }}
                          type="button"
                        >
                          {opcion.nombre}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                  {esUsuarios && usuariosAbierto && (
                    <ul
                      aria-label="Opciones de Usuarios"
                      className="barra-lateral__lista-opciones"
                    >
                      {OPCIONES_USUARIOS.map((opcion) => (
                        <li key={opcion.id}>
                          <button
                            aria-current={
                              opcionUsuariosActiva === opcion.id ? 'page' : undefined
                            }
                            className={`barra-lateral__opcion${opcionUsuariosActiva === opcion.id ? ' barra-lateral__opcion--activa' : ''}`}
                            onClick={() => {
                              alCambiarOpcionUsuarios(opcion.id)
                            }}
                            type="button"
                          >
                            {opcion.nombre}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}

export default BarraLateral
