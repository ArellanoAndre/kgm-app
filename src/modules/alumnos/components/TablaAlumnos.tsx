
import { useState } from 'react'
import type { AlumnoConsulta as Alumno } from '../types/AlumnoConsulta'
import type { RolUsuarioApi } from '../../usuarios/services/usuariosServicio'

type Propiedades = {
  alumnos: Alumno[]
  alVer: (alumno: Alumno) => void
  alEditar: (alumno: Alumno) => void
  alCambiarEstado: (alumno: Alumno) => void
  alRegistrarTutor: (alumno: Alumno) => void
  alAbrirExpediente: (alumno: Alumno) => void
  alAbrirKardex: (alumno: Alumno) => void
  rolUsuario?: RolUsuarioApi | null
  alumnoHistorialParaEnfocar?: number | null
}

export default function TablaAlumnos({
  alumnos,
  alVer,
  alEditar,
  alCambiarEstado,
  alRegistrarTutor,
  alAbrirExpediente,
  alAbrirKardex,
  rolUsuario,
  alumnoHistorialParaEnfocar,
}: Propiedades) {
  const [opcionesAbiertasId, setOpcionesAbiertasId] =
    useState<Alumno['id'] | null>(null)

  if (alumnos.length === 0) {
    return (
      <p className="tabla-alumnos__vacio">
        No hay alumnos que coincidan con los filtros.
      </p>
    )
  }

  const puedeConsultarHistorial =
    rolUsuario === 'ADMINISTRADOR' ||
    rolUsuario === 'DOCENTE' ||
    rolUsuario === 'TUTOR'

  return (
    <div className="tabla-alumnos__contenedor">
      <table className="tabla-alumnos">
        <thead>
          <tr>
            <th scope="col">Nombre</th>
            <th scope="col">CURP</th>
            <th scope="col">Grado</th>
            <th scope="col">Grupo</th>
            <th scope="col">Estado</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>

        <tbody>
          {alumnos.map((alumno) => {
            const nombreCompleto = [
              alumno.nombre,
              alumno.apellidoPaterno,
              alumno.apellidoMaterno,
            ]
              .filter(Boolean)
              .join(' ')

            const tutor = alumno.tutores.find(
              (item) => item.esPrincipal
            )

            const nombreTutor = tutor
              ? `${tutor.parentesco}: ${[
                  tutor.nombre,
                  tutor.apellidoPaterno,
                  tutor.apellidoMaterno,
                ]
                  .filter(Boolean)
                  .join(' ')}`
              : 'Sin tutor asignado'

            return (
              <tr key={alumno.id}>
                <td>
                  <span className="tabla-alumnos__nombre">
                    {nombreCompleto}
                  </span>
                  <span className="tabla-alumnos__tutor">
                    {nombreTutor}
                  </span>
                </td>

                <td className="tabla-alumnos__dato">
                  {alumno.curp}
                </td>

                <td className="tabla-alumnos__dato">
                  {alumno.grado}
                </td>

                <td className="tabla-alumnos__dato">
                  {alumno.grupo}
                </td>

                <td>
                  <span
                    className={`estado-alumno estado-alumno--${alumno.estado.toLowerCase()}`}
                  >
                    {alumno.estado}
                  </span>
                </td>

                <td>
                  <div className="tabla-alumnos__acciones">
                    <button
                      type="button"
                      onClick={() => alVer(alumno)}
                    >
                      Ver
                    </button>

                    <button
                      type="button"
                      onClick={() => alEditar(alumno)}
                    >
                      Editar
                    </button>

                    <details
                      className="tabla-alumnos__mas-opciones"
                      open={opcionesAbiertasId === alumno.id}
                      onToggle={(evento) => {
                        if (evento.currentTarget.open) {
                          setOpcionesAbiertasId(alumno.id)
                        } else {
                          setOpcionesAbiertasId((actual) =>
                            actual === alumno.id
                              ? null
                              : actual
                          )
                        }
                      }}
                    >
                      <summary>Más opciones</summary>

                      {alumno.estado !== 'Egresado' && (
                        <button
                          className="tabla-alumnos__opcion-baja"
                          type="button"
                          onClick={() =>
                            alCambiarEstado(alumno)
                          }
                        >
                          {alumno.estado === 'Activo'
                            ? 'Dar de baja'
                            : 'Reactivar'}
                        </button>
                      )}

                      <button
                        className="tabla-alumnos__opcion-tutor"
                        type="button"
                        onClick={() =>
                          alRegistrarTutor(alumno)
                        }
                      >
                        Registrar tutor
                      </button>

                      <button
                        className="tabla-alumnos__opcion-expediente"
                        type="button"
                        onClick={() =>
                          alAbrirExpediente(alumno)
                        }
                      >
                        Expediente digital
                      </button>

                      {puedeConsultarHistorial && (
                        <button
                          className="tabla-alumnos__opcion-kardex"
                          type="button"
                          data-alumno-historial-id={alumno.id}
                          autoFocus={alumno.id === alumnoHistorialParaEnfocar}
                          onClick={() => alAbrirKardex(alumno)}
                        >
                          Ver historial académico
                        </button>
                      )}

                      {alumno.estado === 'Egresado' && (
                        <span className="tabla-alumnos__sin-opciones">
                          Sin acciones disponibles
                        </span>
                      )}
                    </details>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
