import { useEffect, useState } from 'react'
import {
  cambiarEstadoPeriodo,
  obtenerOpcionesCalificaciones,
  consultarCalificaciones,
  guardarCalificaciones,
  type AsignacionCalificaciones,
  type ConsultaCalificaciones,
  type AlumnoCalificacion,
} from '../services/calificacionesServicio'
import '../styles/registro-calificaciones.css'

type AlumnoEditable = AlumnoCalificacion & {
  calificacion: string
}

const TAMANO_PAGINA = 9

function esValida(valor: string) {
  const numero = Number(valor)
  return valor.trim() !== '' &&
    /^\d+([.,]\d+)?$/.test(valor.trim()) &&
    Number.isFinite(numero) &&
    numero >= 0 &&
    numero <= 10 &&
    Number.isInteger(numero * 2)
}

function mapearAlumnos(alumnos: AlumnoCalificacion[]): AlumnoEditable[] {
  return alumnos.map(a => ({
    ...a,
    calificacion: a.actual === null ? '' : String(a.actual),
  }))
}

function opcionesUnicas(
  asignaciones: AsignacionCalificaciones[],
  id: (a: AsignacionCalificaciones) => string,
  nombre: (a: AsignacionCalificaciones) => string,
) {
  return Array.from(
    new Map(asignaciones.map(a => [id(a), nombre(a)])),
    ([id, nombre]) => ({ id, nombre }),
  )
}

export default function RegistrarCalificaciones() {
  const [opciones, setOpciones] = useState<AsignacionCalificaciones[]>([])
  const [asignacionId, setAsignacionId] = useState('')
  const [periodoId, setPeriodoId] = useState('')
  const [consulta, setConsulta] = useState<ConsultaCalificaciones | null>(null)
  const [alumnos, setAlumnos] = useState<AlumnoEditable[]>([])
  const [pagina, setPagina] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [consultando, setConsultando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [actualizandoPeriodo, setActualizandoPeriodo] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const asignacion = opciones.find(a => String(a.id) === asignacionId)

  const cambios = alumnos.filter(a =>
    a.calificacion !== (a.actual === null ? '' : String(a.actual))
  )

  const invalidas = cambios.filter(a =>
    (a.calificacion.trim() !== '' && !esValida(a.calificacion)) ||
    (a.calificacion.trim() === '' && a.actual !== null)
  )

  const pendientesGuardar = cambios.filter(a =>
    esValida(a.calificacion) &&
    Number(a.calificacion) !== a.actual
  )

  const ocupado = cargando || consultando || guardando || actualizandoPeriodo
  const editable = Boolean(consulta?.periodo.abierto) && !ocupado

  const paginasTotales = Math.ceil(alumnos.length / TAMANO_PAGINA)
  const alumnosVisibles = alumnos.slice(
    pagina * TAMANO_PAGINA,
    (pagina + 1) * TAMANO_PAGINA,
  )

  useEffect(() => {
    let vigente = true

    obtenerOpcionesCalificaciones()
      .then(datos => {
        if (!vigente) return
        setOpciones(datos)

        const primera = datos[0]
        if (primera) {
          setAsignacionId(String(primera.id))
          setPeriodoId(String(primera.periodos[0]?.id ?? ''))
        }
      })
      .catch(e => {
        if (vigente) {
          setError(e instanceof Error ? e.message : 'Error al cargar asignaciones.')
        }
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => { vigente = false }
  }, [])

  useEffect(() => {
    if (!asignacionId || !periodoId) return

    let vigente = true

    setConsultando(true)
    setConsulta(null)
    setAlumnos([])
    setPagina(0)
    setError('')
    setMensaje('')

    consultarCalificaciones(Number(asignacionId), Number(periodoId))
      .then(datos => {
        if (!vigente) return
        setConsulta(datos)
        setAlumnos(mapearAlumnos(datos.alumnos))
      })
      .catch(e => {
        if (vigente) {
          setError(e instanceof Error ? e.message : 'Error al consultar calificaciones.')
        }
      })
      .finally(() => {
        if (vigente) setConsultando(false)
      })

    return () => { vigente = false }
  }, [asignacionId, periodoId])

  useEffect(() => {
    if (!cambios.length) return

    function advertir(evento: BeforeUnloadEvent) {
      evento.preventDefault()
      evento.returnValue = ''
    }

    window.addEventListener('beforeunload', advertir)
    return () => window.removeEventListener('beforeunload', advertir)
  }, [cambios.length])

  function confirmarDescarte() {
    return cambios.length === 0 ||
      window.confirm('Hay cambios sin guardar. Deseas descartarlos?')
  }

  function seleccionarAsignacion(nueva: AsignacionCalificaciones) {
    setAsignacionId(String(nueva.id))
    setPeriodoId(String(nueva.periodos[0]?.id ?? ''))
    setConsulta(null)
    setAlumnos([])
    setPagina(0)
    setMensaje('')
    setError('')
  }

  function cambiarFiltro(
    campo: 'cicloId' | 'grado' | 'grupoId' | 'id',
    valor: string,
  ) {
    if (!asignacion || !confirmarDescarte()) return

    const nueva = opciones.find(a => {
      if (String(a[campo]) !== valor) return false

      if (campo !== 'cicloId' && a.cicloId !== asignacion.cicloId) return false
      if ((campo === 'grupoId' || campo === 'id') && a.grado !== asignacion.grado) return false
      if (campo === 'id' && a.grupoId !== asignacion.grupoId) return false

      return true
    })

    if (nueva && nueva.id !== asignacion.id) {
      seleccionarAsignacion(nueva)
    }
  }

  function cambiarPeriodo(valor: string) {
    if (valor === periodoId || !confirmarDescarte()) return

    setConsulta(null)
    setAlumnos([])
    setPeriodoId(valor)
    setPagina(0)
    setMensaje('')
    setError('')
  }

  function cambiarCalificacion(id: number, valor: string) {
    setAlumnos(actuales => actuales.map(a =>
      a.id === id
        ? { ...a, calificacion: valor.replace(',', '.') }
        : a
    ))
    setMensaje('')
    setError('')
  }

  function cancelar() {
    if (!consulta) return
    setAlumnos(mapearAlumnos(consulta.alumnos))
    setError('')
    setMensaje('')
  }

  async function alternarPeriodo() {
    if (!consulta || ocupado) return

    if (cambios.length > 0) {
      setError('Guarda o cancela los cambios pendientes antes de cambiar el estado del periodo.')
      return
    }

    const abrir = !consulta.periodo.abierto

    if (!window.confirm(
      abrir
        ? '¿Deseas abrir este periodo para capturar calificaciones?'
        : '¿Deseas cerrar este periodo? Se bloqueará la captura y edición.'
    )) return

    setActualizandoPeriodo(true)
    setError('')
    setMensaje('')

    try {
      const respuesta = await cambiarEstadoPeriodo(
        consulta.asignacion.id,
        consulta.periodo.id,
        abrir,
      )

      setConsulta(actual => actual ? {
        ...actual,
        periodo: {
          ...actual.periodo,
          abierto: respuesta.abierto,
        },
      } : actual)

      setOpciones(actuales => actuales.map(a =>
        a.id !== consulta.asignacion.id
          ? a
          : {
              ...a,
              periodos: a.periodos.map(p =>
                p.id === consulta.periodo.id
                  ? { ...p, abierto: respuesta.abierto }
                  : p
              ),
            }
      ))

      setMensaje(respuesta.mensaje)
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'No se pudo cambiar el estado del periodo.'
      )
    } finally {
      setActualizandoPeriodo(false)
    }
  }

  async function guardar() {
    if (!consulta || !editable) return

    if (invalidas.length) {
      setError('Corrige las calificaciones invalidas. No se permite borrar una calificacion registrada desde esta pantalla.')
      return
    }

    if (!pendientesGuardar.length) {
      setMensaje('No hay calificaciones nuevas o modificadas para guardar.')
      return
    }

    if (pendientesGuardar.length > 100) {
      setError('Guarda un maximo de 100 calificaciones modificadas por operacion.')
      return
    }

    setGuardando(true)
    setMensaje('')
    setError('')

    try {
      const respuesta = await guardarCalificaciones(
        consulta.asignacion.id,
        consulta.periodo.id,
        pendientesGuardar.map(a => ({
          alumnoId: a.id,
          valor: Number(a.calificacion),
          observaciones: a.observaciones,
        })),
      )

      try {
        const actualizada = await consultarCalificaciones(
          consulta.asignacion.id,
          consulta.periodo.id,
        )

        setConsulta(actualizada)
        setAlumnos(mapearAlumnos(actualizada.alumnos))
        setMensaje(`${respuesta.mensaje} Registros actualizados: ${respuesta.actualizadas}.`)
      } catch {
        setConsulta(null)
        setAlumnos([])
        setMensaje('Las calificaciones se guardaron correctamente.')
        setError('No se pudo actualizar la consulta. Recarga la pagina antes de continuar.')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron guardar las calificaciones.')
    } finally {
      setGuardando(false)
    }
  }

  const mismoCiclo = opciones.filter(a => a.cicloId === asignacion?.cicloId)
  const mismoGrado = mismoCiclo.filter(a => a.grado === asignacion?.grado)
  const mismoGrupo = mismoGrado.filter(a => a.grupoId === asignacion?.grupoId)

  const filtros = [
    {
      titulo: 'Ciclo escolar',
      campo: 'cicloId' as const,
      valor: String(asignacion?.cicloId ?? ''),
      opciones: opcionesUnicas(opciones, a => String(a.cicloId), a => a.ciclo),
    },
    {
      titulo: 'Grado',
      campo: 'grado' as const,
      valor: asignacion?.grado ?? '',
      opciones: opcionesUnicas(mismoCiclo, a => a.grado, a => a.grado),
    },
    {
      titulo: 'Grupo',
      campo: 'grupoId' as const,
      valor: String(asignacion?.grupoId ?? ''),
      opciones: opcionesUnicas(mismoGrado, a => String(a.grupoId), a => a.grupo),
    },
    {
      titulo: 'Materia',
      campo: 'id' as const,
      valor: asignacionId,
      opciones: opcionesUnicas(mismoGrupo, a => String(a.id), a => a.materia),
    },
  ]

  const guardarDeshabilitado =
    !editable || pendientesGuardar.length === 0 || invalidas.length > 0

  return (
    <section className="registro-calificaciones">
      <header className="rc-encabezado">
        <div>
          <h1>Registro de calificaciones</h1>
          <p>Captura las calificaciones de los alumnos por periodo.</p>
        </div>
        <button
          type="button"
          className="rc-primario"
          disabled={guardarDeshabilitado}
          onClick={guardar}
        >
          {guardando ? 'Guardando...' : 'Guardar calificaciones'}
        </button>
      </header>

      <div className="rc-filtros">
        {filtros.map(filtro => (
          <label key={filtro.campo}>
            {filtro.titulo}
            <select
              value={filtro.valor}
              disabled={ocupado || !asignacion}
              onChange={e => cambiarFiltro(filtro.campo, e.target.value)}
            >
              {!filtro.opciones.length && <option value="">Sin opciones</option>}
              {filtro.opciones.map(opcion => (
                <option key={opcion.id} value={opcion.id}>
                  {opcion.nombre}
                </option>
              ))}
            </select>
          </label>
        ))}

        <label>
          Periodo
          <select
            value={periodoId}
            disabled={ocupado || !asignacion}
            onChange={e => cambiarPeriodo(e.target.value)}
          >
            {!asignacion?.periodos.length && <option value="">Sin periodos</option>}
            {asignacion?.periodos.map(periodo => (
              <option key={periodo.id} value={periodo.id}>
                {periodo.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={`rc-aviso rc-periodo ${
        consulta?.periodo.abierto
          ? 'rc-periodo-abierto'
          : 'rc-periodo-cerrado'
      }`}>
        <div>
          <strong>
            {cargando || consultando
              ? 'Cargando información...'
              : !consulta
                ? 'Sin periodo disponible'
                : consulta.periodo.abierto
                  ? 'Periodo abierto para captura'
                  : 'Periodo cerrado para captura'}
          </strong>
          <div>
            {!consulta
              ? 'Selecciona una asignación y un periodo.'
              : consulta.periodo.abierto
                ? 'Puedes registrar las calificaciones pendientes.'
                : 'Abre el periodo para habilitar el registro de calificaciones.'}
          </div>
        </div>

        {consulta && (
          <button
            type="button"
            className="rc-secundario"
            disabled={ocupado || cambios.length > 0}
            title={cambios.length > 0
              ? 'Guarda o cancela los cambios pendientes'
              : undefined}
            onClick={alternarPeriodo}
          >
            {actualizandoPeriodo
              ? 'Actualizando...'
              : consulta.periodo.abierto
                ? 'Cerrar periodo'
                : 'Abrir periodo'}
          </button>
        )}
      </div>

      <div className="rc-resumen">
        {[
          ['GRUPO', asignacion ? `${asignacion.grado} ${asignacion.grupo}` : '-'],
          ['MATERIA', asignacion?.materia ?? '-'],
          ['DOCENTE', asignacion?.docente ?? '-'],
          ['PERIODO', consulta?.periodo.nombre ?? '-'],
          ['TOTAL DE ALUMNOS', String(alumnos.length)],
        ].map(([titulo, valor]) => (
          <article key={titulo}>
            <small>{titulo}</small>
            <strong>{valor}</strong>
          </article>
        ))}
      </div>

      <div className="rc-tabla-contenedor">
        <table className="rc-tabla">
          <thead>
            <tr>
              <th>#</th>
              <th>ALUMNO</th>
              <th>CALIFICACION</th>
              <th>ESTADO</th>
              <th>OBSERVACIONES</th>
            </tr>
          </thead>

          <tbody>
            {alumnosVisibles.map((alumno, index) => {
              const modificado = alumno.calificacion !==
                (alumno.actual === null ? '' : String(alumno.actual))

              const invalida = modificado && (
                (alumno.calificacion !== '' && !esValida(alumno.calificacion)) ||
                (alumno.calificacion === '' && alumno.actual !== null)
              )

              const estado = invalida
                ? 'Invalida'
                : alumno.calificacion === ''
                  ? 'Pendiente'
                  : modificado
                    ? 'Sin guardar'
                    : 'Capturada'

              return (
                <tr key={alumno.id}>
                  <td>{pagina * TAMANO_PAGINA + index + 1}</td>
                  <td className="rc-alumno">{alumno.nombre}</td>
                  <td>
                    <input
                      aria-label={`Calificacion de ${alumno.nombre}`}
                      type="text"
                      inputMode="decimal"
                      placeholder="-"
                      value={alumno.calificacion}
                      disabled={!editable || alumno.actual !== null}
                      aria-invalid={invalida}
                      onChange={e => cambiarCalificacion(alumno.id, e.target.value)}
                    />
                  </td>
                  <td>
                    <span className={`rc-estado ${
                      invalida
                        ? 'rc-invalida'
                        : estado === 'Capturada'
                          ? 'rc-capturada'
                          : 'rc-pendiente'
                    }`}>
                      {estado}
                    </span>
                  </td>
                  <td className="rc-observaciones">
                    {alumno.observaciones || '-'}
                  </td>
                </tr>
              )
            })}

            {!alumnos.length && (
              <tr>
                <td colSpan={5}>
                  {ocupado ? 'Cargando...' : 'No hay alumnos disponibles.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="rc-paginacion">
        <span>
          Mostrando {alumnos.length ? pagina * TAMANO_PAGINA + 1 : 0}
          {' - '}
          {Math.min((pagina + 1) * TAMANO_PAGINA, alumnos.length)}
          {' de '}{alumnos.length} alumnos
        </span>
        <div>
          <button
            type="button"
            disabled={pagina === 0 || ocupado}
            onClick={() => setPagina(p => p - 1)}
          >
            Anterior
          </button>
          <button
            type="button"
            disabled={pagina >= paginasTotales - 1 || ocupado}
            onClick={() => setPagina(p => p + 1)}
          >
            Siguiente
          </button>
        </div>
      </div>

      <div className="rc-aviso">
        <strong>Validacion</strong>
        <div>
          La calificacion debe estar entre 0 y 10 y ser multiplo de 0.5.
          Puedes dejar pendientes las calificaciones no registradas.
        </div>
        <div>Cambios pendientes: {cambios.length}</div>
        {invalidas.length > 0 && (
          <div role="alert">
            Corrige {invalidas.length} calificaciones invalidas.
            No puedes borrar calificaciones previamente registradas.
          </div>
        )}
      </div>

      {error && <div className="rc-error" role="alert">{error}</div>}
      {mensaje && <div className="rc-exito" role="status">{mensaje}</div>}

      <footer className="rc-pie">
        <button
          type="button"
          className="rc-secundario"
          disabled={ocupado || !cambios.length}
          onClick={cancelar}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="rc-primario"
          disabled={guardarDeshabilitado}
          onClick={guardar}
        >
          {guardando ? 'Guardando...' : 'Guardar calificaciones'}
        </button>
      </footer>
    </section>
  )
}