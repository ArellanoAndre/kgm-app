import { useEffect, useMemo, useState } from 'react'
import {
  cambiarEstadoPeriodo,
  consultarCalificaciones,
  consultarHistorialCalificaciones,
  guardarCalificaciones,
  obtenerOpcionesCalificaciones,
  type AlumnoCalificacion,
  type AsignacionCalificaciones,
  type CambioCalificacion,
  type ConsultaCalificaciones,
} from '../services/calificacionesServicio'
import '../styles/consultarActualizarCalificaciones.css'

type Filtros = {
  cicloId: string
  grado: string
  grupoId: string
  materiaId: string
}

type CalificacionEditable = AlumnoCalificacion & {
  nueva: string
  observacionesActuales: string
}

const TAMANO_PAGINA = 6
const FILTROS_VACIOS: Filtros = {
  cicloId: '',
  grado: '',
  grupoId: '',
  materiaId: '',
}

function valorDesdeTexto(valor: string): number | null {
  if (valor.trim() === '') return null
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : null
}

function valorValido(valor: string): boolean {
  if (valor.trim() === '') return true
  if (!/^\d+(\.\d{0,2})?$/.test(valor.trim())) return false
  const numero = Number(valor)
  return Number.isFinite(numero) && numero >= 0 && numero <= 10
}

function opcionesUnicas(
  asignaciones: AsignacionCalificaciones[],
  obtenerId: (asignacion: AsignacionCalificaciones) => string | number,
  obtenerNombre: (asignacion: AsignacionCalificaciones) => string,
): Array<{ id: string; nombre: string }> {
  const opciones = new Map<string, string>()
  for (const asignacion of asignaciones) {
    const id = String(obtenerId(asignacion))
    opciones.set(id, obtenerNombre(asignacion))
  }
  return Array.from(opciones, ([id, nombre]) => ({ id, nombre }))
}

function coincideConFiltros(
  asignacion: AsignacionCalificaciones,
  filtros: Filtros,
): boolean {
  return (
    (!filtros.cicloId || String(asignacion.cicloId) === filtros.cicloId) &&
    (!filtros.grado || asignacion.grado === filtros.grado) &&
    (!filtros.grupoId || String(asignacion.grupoId) === filtros.grupoId) &&
    (!filtros.materiaId || String(asignacion.materiaId) === filtros.materiaId)
  )
}

function mapearAlumnos(
  alumnos: AlumnoCalificacion[],
): CalificacionEditable[] {
  return alumnos.map((alumno) => ({
    ...alumno,
    nueva: alumno.actual === null ? '' : String(alumno.actual),
    observacionesActuales: alumno.observaciones,
  }))
}

function darFormatoCalificacion(valor: number | null): string {
  if (valor === null) return '—'
  return Number.isInteger(valor) ? String(valor) : String(valor)
}

function darFormatoFecha(fecha: string | null): string {
  if (!fecha) return 'Fecha no disponible'
  return new Date(fecha).toLocaleString('es-MX')
}

export default function ConsultarActualizarCalificaciones() {
  const [opciones, setOpciones] = useState<AsignacionCalificaciones[]>([])
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [asignacionId, setAsignacionId] = useState('')
  const [periodoId, setPeriodoId] = useState('')
  const [consulta, setConsulta] = useState<ConsultaCalificaciones | null>(null)
  const [alumnos, setAlumnos] = useState<CalificacionEditable[]>([])
  const [historial, setHistorial] = useState<CambioCalificacion[]>([])
  const [pagina, setPagina] = useState(0)
  const [cargandoOpciones, setCargandoOpciones] = useState(true)
  const [consultando, setConsultando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [actualizandoPeriodo, setActualizandoPeriodo] = useState(false)
  const [error, setError] = useState('')
  const [confirmacion, setConfirmacion] = useState('')

  useEffect(() => {
    let vigente = true
    obtenerOpcionesCalificaciones()
      .then((asignaciones) => {
        if (!vigente) return
        setOpciones(asignaciones)
        const primera = asignaciones[0]
        if (primera) {
          setFiltros({
            cicloId: String(primera.cicloId),
            grado: primera.grado,
            grupoId: String(primera.grupoId),
            materiaId: String(primera.materiaId),
          })
          setAsignacionId(String(primera.id))
          setPeriodoId(String(primera.periodos[0]?.id ?? ''))
        }
      })
      .catch((errorCarga: unknown) => {
        if (!vigente) return
        setError(
          errorCarga instanceof Error
            ? errorCarga.message
            : 'No se pudieron cargar las asignaciones.',
        )
      })
      .finally(() => {
        if (vigente) setCargandoOpciones(false)
      })

    return () => {
      vigente = false
    }
  }, [])

  const asignacionSeleccionada = opciones.find(
    (asignacion) => String(asignacion.id) === asignacionId,
  )
  const periodoSeleccionado =
    consulta?.periodo ??
    asignacionSeleccionada?.periodos.find(
      (periodo) => String(periodo.id) === periodoId,
    )

  const opcionesGrado = useMemo(
    () =>
      opcionesUnicas(
        opciones.filter(
          (asignacion) =>
            !filtros.cicloId ||
            String(asignacion.cicloId) === filtros.cicloId,
        ),
        (asignacion) => asignacion.grado,
        (asignacion) => asignacion.grado,
      ),
    [opciones, filtros.cicloId],
  )

  const opcionesGrupo = useMemo(
    () =>
      opcionesUnicas(
        opciones.filter(
          (asignacion) =>
            (!filtros.cicloId ||
              String(asignacion.cicloId) === filtros.cicloId) &&
            (!filtros.grado || asignacion.grado === filtros.grado),
        ),
        (asignacion) => asignacion.grupoId,
        (asignacion) => asignacion.grupo,
      ),
    [opciones, filtros.cicloId, filtros.grado],
  )

  const opcionesMateria = useMemo(
    () =>
      opcionesUnicas(
        opciones.filter(
          (asignacion) =>
            (!filtros.cicloId ||
              String(asignacion.cicloId) === filtros.cicloId) &&
            (!filtros.grado || asignacion.grado === filtros.grado) &&
            (!filtros.grupoId ||
              String(asignacion.grupoId) === filtros.grupoId),
        ),
        (asignacion) => asignacion.materiaId,
        (asignacion) => asignacion.materia,
      ),
    [opciones, filtros.cicloId, filtros.grado, filtros.grupoId],
  )

  const opcionesCiclo = useMemo(
    () =>
      opcionesUnicas(
        opciones,
        (asignacion) => asignacion.cicloId,
        (asignacion) => asignacion.ciclo,
      ),
    [opciones],
  )

  const cambiosPendientes = useMemo(
    () =>
      alumnos.filter((alumno) => {
        const calificacion = valorDesdeTexto(alumno.nueva)
        return (
          calificacion !== alumno.actual ||
          alumno.observaciones.trim() !== alumno.observacionesActuales.trim()
        )
      }),
    [alumnos],
  )
  const calificacionesInvalidas = useMemo(
    () => alumnos.filter((alumno) => !valorValido(alumno.nueva)),
    [alumnos],
  )
  const alumnosVisibles = alumnos.slice(
    pagina * TAMANO_PAGINA,
    (pagina + 1) * TAMANO_PAGINA,
  )
  const paginasTotales = Math.ceil(alumnos.length / TAMANO_PAGINA)

  function seleccionarAsignacion(asignacion: AsignacionCalificaciones) {
    setFiltros({
      cicloId: String(asignacion.cicloId),
      grado: asignacion.grado,
      grupoId: String(asignacion.grupoId),
      materiaId: String(asignacion.materiaId),
    })
    setAsignacionId(String(asignacion.id))
    setPeriodoId(String(asignacion.periodos[0]?.id ?? ''))
    setConsulta(null)
    setAlumnos([])
    setHistorial([])
    setPagina(0)
    setError('')
    setConfirmacion('')
  }

  function cambiarFiltro(clave: keyof Filtros, valor: string) {
    if (
      cambiosPendientes.length > 0 &&
      !window.confirm('Se perderán los cambios sin guardar. ¿Deseas continuar?')
    ) {
      return
    }

    const siguientesFiltros = { ...filtros, [clave]: valor }
    const asignacion = opciones.find((item) =>
      coincideConFiltros(item, siguientesFiltros),
    )
    if (asignacion) {
      seleccionarAsignacion(asignacion)
      return
    }

    setFiltros(siguientesFiltros)
    setAsignacionId('')
    setPeriodoId('')
    setConsulta(null)
    setAlumnos([])
    setHistorial([])
    setPagina(0)
    setError('')
    setConfirmacion('')
  }

  function cambiarPeriodo(id: string) {
    if (
      cambiosPendientes.length > 0 &&
      !window.confirm('Se perderán los cambios sin guardar. ¿Deseas continuar?')
    ) {
      return
    }
    setPeriodoId(id)
    setConsulta(null)
    setAlumnos([])
    setHistorial([])
    setPagina(0)
    setError('')
    setConfirmacion('')
  }

  async function consultar() {
    if (!asignacionId || !periodoId) {
      setError('Selecciona una asignación académica y un periodo.')
      return
    }

    setConsultando(true)
    setError('')
    setConfirmacion('')
    try {
      const [respuesta, cambios] = await Promise.all([
        consultarCalificaciones(Number(asignacionId), Number(periodoId)),
        consultarHistorialCalificaciones(
          Number(asignacionId),
          Number(periodoId),
        ),
      ])
      setConsulta(respuesta)
      setAlumnos(mapearAlumnos(respuesta.alumnos))
      setHistorial(cambios)
      setPagina(0)
    } catch (errorConsulta: unknown) {
      setError(
        errorConsulta instanceof Error
          ? errorConsulta.message
          : 'No se pudieron consultar las calificaciones.',
      )
      setConsulta(null)
      setAlumnos([])
      setHistorial([])
    } finally {
      setConsultando(false)
    }
  }

  function cambiarCalificacion(alumnoId: number, nueva: string) {
    setAlumnos((actuales) =>
      actuales.map((alumno) =>
        alumno.id === alumnoId ? { ...alumno, nueva } : alumno,
      ),
    )
    setConfirmacion('')
  }

  function cambiarObservaciones(alumnoId: number, observaciones: string) {
    setAlumnos((actuales) =>
      actuales.map((alumno) =>
        alumno.id === alumnoId ? { ...alumno, observaciones } : alumno,
      ),
    )
    setConfirmacion('')
  }

  function restablecerCambios() {
    setAlumnos((actuales) =>
      actuales.map((alumno) => ({
        ...alumno,
        nueva: alumno.actual === null ? '' : String(alumno.actual),
        observaciones: alumno.observacionesActuales,
      })),
    )
    setConfirmacion('')
    setError('')
  }

  async function guardarCambios() {
    if (!consulta || !consulta.periodo.abierto || calificacionesInvalidas.length) {
      return
    }

    setGuardando(true)
    setError('')
    setConfirmacion('')
    try {
      const respuesta = await guardarCalificaciones(
        consulta.asignacion.id,
        consulta.periodo.id,
        alumnos.map((alumno) => ({
          alumnoId: alumno.id,
          valor: valorDesdeTexto(alumno.nueva),
          observaciones: alumno.observaciones,
        })),
      )
      const [actualizada, cambios] = await Promise.all([
        consultarCalificaciones(consulta.asignacion.id, consulta.periodo.id),
        consultarHistorialCalificaciones(
          consulta.asignacion.id,
          consulta.periodo.id,
        ),
      ])
      setConsulta(actualizada)
      setAlumnos(mapearAlumnos(actualizada.alumnos))
      setHistorial(cambios)
      setConfirmacion(respuesta.mensaje)
    } catch (errorGuardado: unknown) {
      setError(
        errorGuardado instanceof Error
          ? errorGuardado.message
          : 'No se pudieron guardar las calificaciones.',
      )
    } finally {
      setGuardando(false)
    }
  }

  async function alternarPeriodo() {
    if (!consulta || !consulta.periodo) return
    setActualizandoPeriodo(true)
    setError('')
    setConfirmacion('')
    try {
      const respuesta = await cambiarEstadoPeriodo(
        consulta.asignacion.id,
        consulta.periodo.id,
        !consulta.periodo.abierto,
      )
      setOpciones((actuales) =>
        actuales.map((asignacion) =>
          asignacion.id !== consulta.asignacion.id
            ? asignacion
            : {
                ...asignacion,
                periodos: asignacion.periodos.map((periodo) =>
                  periodo.id === consulta.periodo.id
                    ? { ...periodo, abierto: respuesta.abierto }
                    : periodo,
                ),
              },
        ),
      )
      setConsulta((actual) =>
        actual
          ? {
              ...actual,
              periodo: { ...actual.periodo, abierto: respuesta.abierto },
            }
          : actual,
      )
      setConfirmacion(respuesta.mensaje)
    } catch (errorPeriodo: unknown) {
      setError(
        errorPeriodo instanceof Error
          ? errorPeriodo.message
          : 'No se pudo actualizar el estado del periodo.',
      )
    } finally {
      setActualizandoPeriodo(false)
    }
  }

  function estadoAlumno(alumno: CalificacionEditable): string {
    if (!valorValido(alumno.nueva)) return 'Revisar'
    if (
      valorDesdeTexto(alumno.nueva) !== alumno.actual ||
      alumno.observaciones.trim() !== alumno.observacionesActuales.trim()
    ) {
      return 'Modificada'
    }
    if (alumno.actual === null) return 'Pendiente'
    return 'Sin cambios'
  }

  const botonGuardarDeshabilitado =
    !consulta?.periodo.abierto ||
    cambiosPendientes.length === 0 ||
    calificacionesInvalidas.length > 0 ||
    guardando ||
    consultando

  return (
    <section
      aria-labelledby="calificaciones-titulo"
      className="pagina-calificaciones"
    >
      <header className="pagina-calificaciones__encabezado">
        <div>
          <h1 id="calificaciones-titulo">
            Consultar y actualizar calificaciones
          </h1>
          <p>
            Consulta las calificaciones registradas y actualiza las de tus
            asignaciones académicas.
          </p>
        </div>
        <button
          className="calificaciones-boton calificaciones-boton--primario"
          disabled={botonGuardarDeshabilitado}
          onClick={guardarCambios}
          type="button"
        >
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </header>

      {error && (
        <p className="calificaciones-error" role="alert">
          {error}
        </p>
      )}

      {cargandoOpciones ? (
        <p className="calificaciones-estado-carga" role="status">
          Cargando asignaciones...
        </p>
      ) : opciones.length === 0 ? (
        <p className="calificaciones-aviso" role="status">
          No hay asignaciones académicas disponibles para tu usuario.
        </p>
      ) : (
        <>
          <div className="calificaciones-filtros">
            <label>
              <span>Ciclo escolar</span>
              <select
                onChange={(evento) =>
                  cambiarFiltro('cicloId', evento.target.value)
                }
                value={filtros.cicloId}
              >
                {opcionesCiclo.map((opcion) => (
                  <option key={opcion.id} value={opcion.id}>
                    {opcion.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Grado</span>
              <select
                onChange={(evento) =>
                  cambiarFiltro('grado', evento.target.value)
                }
                value={filtros.grado}
              >
                {opcionesGrado.map((opcion) => (
                  <option key={opcion.id} value={opcion.id}>
                    {opcion.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Grupo</span>
              <select
                onChange={(evento) =>
                  cambiarFiltro('grupoId', evento.target.value)
                }
                value={filtros.grupoId}
              >
                {opcionesGrupo.map((opcion) => (
                  <option key={opcion.id} value={opcion.id}>
                    {opcion.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="calificaciones-filtros__materia">
              <span>Materia</span>
              <select
                onChange={(evento) =>
                  cambiarFiltro('materiaId', evento.target.value)
                }
                value={filtros.materiaId}
              >
                {opcionesMateria.map((opcion) => (
                  <option key={opcion.id} value={opcion.id}>
                    {opcion.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Periodo</span>
              <select
                onChange={(evento) => cambiarPeriodo(evento.target.value)}
                value={periodoId}
              >
                {(asignacionSeleccionada?.periodos ?? []).map((periodo) => (
                  <option key={periodo.id} value={periodo.id}>
                    {periodo.nombre}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="calificaciones-boton calificaciones-boton--primario calificaciones-filtros__consultar"
              disabled={
                !asignacionId || !periodoId || consultando || cargandoOpciones
              }
              onClick={consultar}
              type="button"
            >
              {consultando ? 'Consultando...' : 'Consultar'}
            </button>
          </div>

          {asignacionSeleccionada && (
            <div className="calificaciones-aviso calificaciones-aviso--periodo">
              <div>
                <strong>
                  {periodoSeleccionado?.abierto
                    ? 'Periodo abierto para edición'
                    : 'Periodo cerrado para edición'}
                </strong>
                <span>
                  {periodoSeleccionado?.abierto
                    ? 'Las calificaciones de esta asignación pueden actualizarse.'
                    : 'Abre el periodo para habilitar la captura o edición de calificaciones.'}
                </span>
              </div>
              <button
                className="calificaciones-boton calificaciones-boton--secundario"
                disabled={
                  !consulta ||
                  cambiosPendientes.length > 0 ||
                  actualizandoPeriodo
                }
                onClick={alternarPeriodo}
                type="button"
              >
                {actualizandoPeriodo
                  ? 'Actualizando...'
                  : periodoSeleccionado?.abierto
                    ? 'Cerrar periodo'
                    : 'Abrir periodo'}
              </button>
            </div>
          )}

          {consulta && (
            <>
              <section
                aria-label="Resumen del grupo consultado"
                className="calificaciones-resumen"
              >
                <div>
                  <span>Grupo</span>
                  <strong>
                    {consulta.asignacion.grado} {consulta.asignacion.grupo}
                  </strong>
                </div>
                <div>
                  <span>Materia</span>
                  <strong>{consulta.asignacion.materia}</strong>
                </div>
                <div>
                  <span>Docente</span>
                  <strong>{consulta.asignacion.docente}</strong>
                </div>
                <div>
                  <span>Periodo</span>
                  <strong>{consulta.periodo.nombre}</strong>
                </div>
                <div>
                  <span>Total de alumnos</span>
                  <strong>{alumnos.length}</strong>
                </div>
              </section>

              <div className="calificaciones-tabla__desplazamiento">
                <table className="calificaciones-tabla">
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Alumno</th>
                      <th scope="col">Calificación actual</th>
                      <th scope="col">Nueva calificación</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Observaciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alumnosVisibles.map((alumno, indice) => {
                      const estado = estadoAlumno(alumno)
                      const esValida = valorValido(alumno.nueva)
                      return (
                        <tr key={alumno.id}>
                          <td>{pagina * TAMANO_PAGINA + indice + 1}</td>
                          <td className="calificaciones-tabla__alumno">
                            {alumno.nombre}
                          </td>
                          <td>{darFormatoCalificacion(alumno.actual)}</td>
                          <td>
                            <input
                              aria-label={`Nueva calificación de ${alumno.nombre}`}
                              className={
                                alumno.actual !== valorDesdeTexto(alumno.nueva)
                                  ? 'calificaciones-tabla__entrada calificaciones-tabla__entrada--modificada'
                                  : 'calificaciones-tabla__entrada'
                              }
                              disabled={!consulta.periodo.abierto || guardando}
                              max="10"
                              min="0"
                              onChange={(evento) =>
                                cambiarCalificacion(
                                  alumno.id,
                                  evento.target.value,
                                )
                              }
                              step="0.01"
                              type="number"
                              value={alumno.nueva}
                            />
                            {!esValida && (
                              <span className="calificaciones-tabla__error">
                                Debe estar entre 0 y 10 con máximo dos decimales.
                              </span>
                            )}
                          </td>
                          <td>
                            <span
                              className={`calificaciones-estado calificaciones-estado--${estado.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              {estado}
                            </span>
                          </td>
                          <td className="calificaciones-tabla__observaciones">
                            <input
                              aria-label={`Observaciones de ${alumno.nombre}`}
                              className="calificaciones-tabla__observacion"
                              disabled={!consulta.periodo.abierto || guardando}
                              maxLength={500}
                              onChange={(evento) =>
                                cambiarObservaciones(
                                  alumno.id,
                                  evento.target.value,
                                )
                              }
                              value={alumno.observaciones}
                            />
                          </td>
                        </tr>
                      )
                    })}
                    {alumnos.length === 0 && (
                      <tr>
                        <td colSpan={6}>
                          No hay alumnos activos inscritos en este grupo.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {alumnos.length > 0 && (
                <div className="calificaciones-paginacion">
                  <span>
                    Mostrando {pagina * TAMANO_PAGINA + 1}–
                    {Math.min(
                      (pagina + 1) * TAMANO_PAGINA,
                      alumnos.length,
                    )}{' '}
                    de {alumnos.length} alumnos
                  </span>
                  <div>
                    <button
                      className="calificaciones-boton calificaciones-boton--secundario"
                      disabled={pagina === 0}
                      onClick={() =>
                        setPagina((actual) => Math.max(0, actual - 1))
                      }
                      type="button"
                    >
                      Anterior
                    </button>
                    <button
                      className="calificaciones-boton calificaciones-boton--secundario"
                      disabled={pagina >= paginasTotales - 1}
                      onClick={() =>
                        setPagina((actual) =>
                          Math.min(paginasTotales - 1, actual + 1),
                        )
                      }
                      type="button"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              )}

              <div className="calificaciones-aviso calificaciones-aviso--validacion">
                <strong>Validación</strong>
                <span>
                  La calificación debe estar entre 0 y 10 y admite hasta dos
                  decimales. El servidor valida el rango antes de guardar.
                </span>
              </div>

              <section
                aria-label="Guardar cambios de calificaciones"
                className="calificaciones-cambios"
              >
                <div className="calificaciones-cambios__pendientes">
                  <span>Cambios pendientes</span>
                  <strong>{cambiosPendientes.length}</strong>
                </div>
                <div className="calificaciones-cambios__acciones">
                  <button
                    className="calificaciones-boton calificaciones-boton--secundario"
                    disabled={cambiosPendientes.length === 0 || guardando}
                    onClick={restablecerCambios}
                    type="button"
                  >
                    Restablecer cambios
                  </button>
                  <button
                    className="calificaciones-boton calificaciones-boton--primario"
                    disabled={botonGuardarDeshabilitado}
                    onClick={guardarCambios}
                    type="button"
                  >
                    {guardando ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>
              </section>

              {confirmacion && (
                <p className="calificaciones-confirmacion" role="status">
                  {confirmacion}
                </p>
              )}

              <details className="calificaciones-historial">
                <summary>Historial de cambios ({historial.length})</summary>
                {historial.length === 0 ? (
                  <p>Aún no hay cambios guardados para este periodo.</p>
                ) : (
                  <ul>
                    {historial.map((cambio) => (
                      <li key={cambio.id}>
                        <strong>{cambio.alumno}</strong>
                        <span>
                          {darFormatoCalificacion(cambio.anterior)} →{' '}
                          {darFormatoCalificacion(cambio.nueva)}
                        </span>
                        <span>Por {cambio.usuario}</span>
                        <time dateTime={cambio.fecha ?? undefined}>
                          {darFormatoFecha(cambio.fecha)}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
              </details>
            </>
          )}
        </>
      )}
    </section>
  )
}
