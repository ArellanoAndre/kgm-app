import { useMemo, useState } from 'react'
import '../styles/consultarActualizarCalificaciones.css'

type CalificacionAlumno = {
  id: number
  nombre: string
  actual: number | null
  nueva: string
  observaciones: string
}

type CambioCalificacion = {
  alumno: string
  anterior: number | null
  nueva: number | null
  fecha: string
}

const TAMANO_PAGINA = 6
const CICLOS = ['2026–2027', '2025–2026']
const GRADOS = ['5°', '6°', '4°']
const GRUPOS = ['A', 'B', 'C']
const MATERIAS = ['Matemáticas', 'Español', 'Ciencias']
const PERIODOS = ['1er periodo', '2do periodo', '3er periodo']

const ALUMNOS_DEMO: Array<{
  nombre: string
  calificacion: number | null
  observaciones: string
}> = [
  { nombre: 'Ana García López', calificacion: 8, observaciones: 'Participación destacada en ejercicios.' },
  { nombre: 'Luis Mendoza Ríos', calificacion: 7, observaciones: 'Buen desempeño en problemas.' },
  { nombre: 'Sofía Navarro Díaz', calificacion: 9, observaciones: 'Excelente comprensión de conceptos.' },
  { nombre: 'Diego Flores Vázquez', calificacion: 6, observaciones: 'Requiere reforzamiento en operaciones.' },
  { nombre: 'Valentina Castro Romero', calificacion: 5, observaciones: 'Avance regular.' },
  { nombre: 'Camila Soto Morales', calificacion: null, observaciones: 'Por capturar' },
  { nombre: 'Mateo Hernández Ruiz', calificacion: 8, observaciones: 'Entrega actividades a tiempo.' },
  { nombre: 'Regina Torres Jiménez', calificacion: 9, observaciones: 'Buen trabajo en clase.' },
  { nombre: 'Sebastián Cruz Herrera', calificacion: 7, observaciones: 'Puede mejorar la precisión.' },
  { nombre: 'Valeria Ortiz Luna', calificacion: 10, observaciones: 'Desempeño sobresaliente.' },
  { nombre: 'Daniel Reyes Aguilar', calificacion: 6, observaciones: 'Necesita practicar procedimientos.' },
  { nombre: 'Natalia Flores Vega', calificacion: 8, observaciones: 'Participa con frecuencia.' },
  { nombre: 'Emiliano Pérez León', calificacion: 7, observaciones: 'Avance constante.' },
  { nombre: 'Renata Sánchez Gil', calificacion: 9, observaciones: 'Resuelve ejercicios correctamente.' },
  { nombre: 'Gael Ramírez Cruz', calificacion: null, observaciones: 'Por capturar' },
  { nombre: 'Mariana Reyes Soto', calificacion: 8, observaciones: 'Buen seguimiento de instrucciones.' },
  { nombre: 'Santiago Morales Díaz', calificacion: 5, observaciones: 'Requiere apoyo adicional.' },
  { nombre: 'Ximena Jiménez Paz', calificacion: 10, observaciones: 'Excelente trabajo.' },
  { nombre: 'Leonardo Vega Ríos', calificacion: 7, observaciones: 'Avance regular.' },
  { nombre: 'Camila Herrera Solís', calificacion: 8, observaciones: 'Muestra interés en la materia.' },
  { nombre: 'Pablo Aguilar Núñez', calificacion: 6, observaciones: 'Repasar operaciones básicas.' },
  { nombre: 'Alexa Romero Gil', calificacion: 9, observaciones: 'Buen razonamiento matemático.' },
  { nombre: 'Andrés Luna Castro', calificacion: 7, observaciones: 'Cumple con las actividades.' },
  { nombre: 'Regina León Torres', calificacion: 8, observaciones: 'Participación constante.' },
  { nombre: 'Tomás Díaz Navarro', calificacion: null, observaciones: 'Por capturar' },
  { nombre: 'Isabella Ríos Méndez', calificacion: 9, observaciones: 'Excelente comprensión.' },
  { nombre: 'Nicolás Soto García', calificacion: 6, observaciones: 'Continuar reforzando el tema.' },
  { nombre: 'Elena Vázquez Ortiz', calificacion: 8, observaciones: 'Buen desempeño general.' },
]

function crearAlumnosDemo(): CalificacionAlumno[] {
  return ALUMNOS_DEMO.map((alumno, indice) => ({
    id: indice + 1,
    nombre: alumno.nombre,
    actual: alumno.calificacion,
    nueva: String(alumno.calificacion ?? ''),
    observaciones: alumno.observaciones,
  })).map((alumno) =>
    alumno.id === 2 ? { ...alumno, nueva: '8' } : alumno,
  )
}

function calificacionDesdeTexto(valor: string): number | null {
  if (valor.trim() === '') return null
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : null
}

function textoCalificacion(valor: number | null): string {
  return valor === null ? '—' : String(valor)
}

function obtenerEstado(alumno: CalificacionAlumno): string {
  if (alumno.nueva.trim() === '') return 'Pendiente'
  const nueva = Number(alumno.nueva)
  if (!Number.isFinite(nueva) || nueva < 0 || nueva > 10) return 'Revisar'
  if (nueva !== alumno.actual) return 'Modificada'
  return 'Sin cambios'
}

function tieneCambio(alumno: CalificacionAlumno): boolean {
  if (alumno.nueva.trim() !== '' && !Number.isFinite(Number(alumno.nueva))) {
    return true
  }
  if (
    alumno.nueva.trim() !== '' &&
    (Number(alumno.nueva) < 0 || Number(alumno.nueva) > 10)
  ) {
    return true
  }
  return calificacionDesdeTexto(alumno.nueva) !== alumno.actual
}

export default function ConsultarActualizarCalificaciones() {
  const [ciclo, setCiclo] = useState(CICLOS[0])
  const [grado, setGrado] = useState(GRADOS[0])
  const [grupo, setGrupo] = useState(GRUPOS[0])
  const [materia, setMateria] = useState(MATERIAS[0])
  const [periodo, setPeriodo] = useState(PERIODOS[0])
  const [filtrosConsultados, setFiltrosConsultados] = useState({
    ciclo: CICLOS[0],
    grado: GRADOS[0],
    grupo: GRUPOS[0],
    materia: MATERIAS[0],
    periodo: PERIODOS[0],
  })
  const [alumnos, setAlumnos] = useState(crearAlumnosDemo)
  const [pagina, setPagina] = useState(0)
  const [historial, setHistorial] = useState<CambioCalificacion[]>([])
  const [confirmacion, setConfirmacion] = useState('')

  const periodoAbierto = filtrosConsultados.periodo === PERIODOS[0]
  const calificacionesInvalidas = useMemo(
    () =>
      alumnos.filter((alumno) => {
        if (alumno.nueva.trim() === '') return false
        const calificacion = Number(alumno.nueva)
        return (
          !Number.isFinite(calificacion) ||
          calificacion < 0 ||
          calificacion > 10
        )
      }),
    [alumnos],
  )
  const cambiosPendientes = useMemo(
    () => alumnos.filter(tieneCambio),
    [alumnos],
  )
  const alumnosVisibles = alumnos.slice(
    pagina * TAMANO_PAGINA,
    (pagina + 1) * TAMANO_PAGINA,
  )
  const paginasTotales = Math.ceil(alumnos.length / TAMANO_PAGINA)
  const docenteAsignado =
    filtrosConsultados.grupo === 'A' ? 'Elena Cruz Sánchez' : 'Docente asignado'

  function consultar() {
    setFiltrosConsultados({ ciclo, grado, grupo, materia, periodo })
    setPagina(0)
    setConfirmacion('')
  }

  function cambiarCalificacion(alumnoId: number, nueva: string) {
    setAlumnos((actuales) =>
      actuales.map((alumno) =>
        alumno.id === alumnoId ? { ...alumno, nueva } : alumno,
      ),
    )
    setConfirmacion('')
  }

  function restablecerCambios() {
    setAlumnos((actuales) =>
      actuales.map((alumno) => ({
        ...alumno,
        nueva: textoCalificacion(alumno.actual).replace('—', ''),
      })),
    )
    setConfirmacion('')
  }

  function guardarCambios() {
    if (!periodoAbierto || calificacionesInvalidas.length > 0) return

    const cambios = cambiosPendientes.map((alumno) => {
      const nueva = calificacionDesdeTexto(alumno.nueva)
      return {
        alumno: alumno.nombre,
        anterior: alumno.actual,
        nueva,
        fecha: new Date().toLocaleString('es-MX'),
      }
    })

    setAlumnos((actuales) =>
      actuales.map((alumno) => ({
        ...alumno,
        actual: calificacionDesdeTexto(alumno.nueva),
      })),
    )
    setHistorial((actual) => [...cambios, ...actual])
    setConfirmacion(
      'Las calificaciones fueron validadas y actualizadas en esta demostración local. No se enviaron a la API.',
    )
  }

  const botonGuardarDeshabilitado =
    !periodoAbierto ||
    cambiosPendientes.length === 0 ||
    calificacionesInvalidas.length > 0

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
            Consulta las calificaciones registradas y realiza correcciones
            cuando sea necesario.
          </p>
        </div>
        <button
          className="calificaciones-boton calificaciones-boton--primario"
          disabled={botonGuardarDeshabilitado}
          onClick={guardarCambios}
          type="button"
        >
          Guardar cambios
        </button>
      </header>

      <p className="calificaciones-demo" role="note">
        Vista de demostración: los datos son locales y todavía no se conectan
        con el backend.
      </p>

      <div className="calificaciones-filtros">
        <label>
          <span>Ciclo escolar</span>
          <select
            onChange={(evento) => setCiclo(evento.target.value)}
            value={ciclo}
          >
            {CICLOS.map((opcion) => (
              <option key={opcion}>{opcion}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Grado</span>
          <select
            onChange={(evento) => setGrado(evento.target.value)}
            value={grado}
          >
            {GRADOS.map((opcion) => (
              <option key={opcion}>{opcion}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Grupo</span>
          <select
            onChange={(evento) => setGrupo(evento.target.value)}
            value={grupo}
          >
            {GRUPOS.map((opcion) => (
              <option key={opcion}>{opcion}</option>
            ))}
          </select>
        </label>
        <label className="calificaciones-filtros__materia">
          <span>Materia</span>
          <select
            onChange={(evento) => setMateria(evento.target.value)}
            value={materia}
          >
            {MATERIAS.map((opcion) => (
              <option key={opcion}>{opcion}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Periodo</span>
          <select
            onChange={(evento) => setPeriodo(evento.target.value)}
            value={periodo}
          >
            {PERIODOS.map((opcion) => (
              <option key={opcion}>{opcion}</option>
            ))}
          </select>
        </label>
        <button
          className="calificaciones-boton calificaciones-boton--primario calificaciones-filtros__consultar"
          onClick={consultar}
          type="button"
        >
          Consultar
        </button>
      </div>

      <div
        className={`calificaciones-aviso${periodoAbierto ? '' : ' calificaciones-aviso--cerrado'}`}
        role="status"
      >
        <strong>
          {periodoAbierto
            ? 'Periodo abierto para edición'
            : 'Periodo cerrado para edición'}
        </strong>
        <span>
          {periodoAbierto
            ? 'Las calificaciones de este periodo todavía pueden ser actualizadas.'
            : 'Este periodo no está habilitado para edición en esta demostración.'}
        </span>
      </div>

      <section
        aria-label="Resumen del grupo consultado"
        className="calificaciones-resumen"
      >
        <div>
          <span>Grupo</span>
          <strong>{filtrosConsultados.grado} {filtrosConsultados.grupo}</strong>
        </div>
        <div>
          <span>Materia</span>
          <strong>{filtrosConsultados.materia}</strong>
        </div>
        <div>
          <span>Docente</span>
          <strong>{docenteAsignado}</strong>
        </div>
        <div>
          <span>Periodo</span>
          <strong>{filtrosConsultados.periodo}</strong>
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
              const estado = obtenerEstado(alumno)
              const esValida =
                alumno.nueva.trim() === '' ||
                (Number.isFinite(Number(alumno.nueva)) &&
                  Number(alumno.nueva) >= 0 &&
                  Number(alumno.nueva) <= 10)

              return (
                <tr key={alumno.id}>
                  <td>{pagina * TAMANO_PAGINA + indice + 1}</td>
                  <td className="calificaciones-tabla__alumno">
                    {alumno.nombre}
                  </td>
                  <td>{textoCalificacion(alumno.actual)}</td>
                  <td>
                    <input
                      aria-label={`Nueva calificación de ${alumno.nombre}`}
                      className={
                        alumno.actual !== calificacionDesdeTexto(alumno.nueva)
                          ? 'calificaciones-tabla__entrada calificaciones-tabla__entrada--modificada'
                          : 'calificaciones-tabla__entrada'
                      }
                      disabled={!periodoAbierto}
                      max="10"
                      min="0"
                      onChange={(evento) =>
                        cambiarCalificacion(alumno.id, evento.target.value)
                      }
                      step="0.1"
                      type="number"
                      value={alumno.nueva}
                    />
                    {!esValida && (
                      <span className="calificaciones-tabla__error">
                        Debe estar entre 0 y 10.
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
                    {alumno.observaciones}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="calificaciones-paginacion">
        <span>
          Mostrando {pagina * TAMANO_PAGINA + 1}–
          {Math.min((pagina + 1) * TAMANO_PAGINA, alumnos.length)} de{' '}
          {alumnos.length} alumnos
        </span>
        <div>
          <button
            className="calificaciones-boton calificaciones-boton--secundario"
            disabled={pagina === 0}
            onClick={() => setPagina((actual) => Math.max(0, actual - 1))}
            type="button"
          >
            Anterior
          </button>
          <button
            className="calificaciones-boton calificaciones-boton--secundario"
            disabled={pagina >= paginasTotales - 1}
            onClick={() =>
              setPagina((actual) => Math.min(paginasTotales - 1, actual + 1))
            }
            type="button"
          >
            Siguiente
          </button>
        </div>
      </div>

      <div className="calificaciones-aviso calificaciones-aviso--validacion">
        <strong>Validación</strong>
        <span>La calificación debe estar entre 0 y 10.</span>
      </div>

      {!periodoAbierto && (
        <div className="calificaciones-aviso calificaciones-aviso--permiso">
          <strong>Permiso de edición</strong>
          <span>Solo pueden modificarse calificaciones de periodos habilitados para edición.</span>
        </div>
      )}

      <div className="calificaciones-aviso calificaciones-aviso--permiso">
        <strong>Permiso de edición</strong>
        <span>Solo pueden modificarse calificaciones de periodos habilitados para edición.</span>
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
            disabled={cambiosPendientes.length === 0}
            onClick={restablecerCambios}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="calificaciones-boton calificaciones-boton--secundario"
            disabled={cambiosPendientes.length === 0}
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
            Guardar cambios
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
          <p>Aún no hay cambios confirmados en esta demostración.</p>
        ) : (
          <ul>
            {historial.map((cambio, indice) => (
              <li key={`${cambio.alumno}-${cambio.fecha}-${indice}`}>
                <strong>{cambio.alumno}</strong>
                <span>
                  {textoCalificacion(cambio.anterior)} →{' '}
                  {textoCalificacion(cambio.nueva)}
                </span>
                <time>{cambio.fecha}</time>
              </li>
            ))}
          </ul>
        )}
      </details>
    </section>
  )
}
