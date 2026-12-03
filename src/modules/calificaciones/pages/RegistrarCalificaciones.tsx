import { useState } from 'react'
import { ALUMNOS_MOCK } from '../data/calificacionesMock'
import '../styles/registro-calificaciones.css'

export default function RegistrarCalificaciones() {
  const [periodo, setPeriodo] = useState('1er periodo')
  const [registros, setRegistros] = useState(() => ({
    '1er periodo': ALUMNOS_MOCK.map(a => ({ ...a })),
  }) as Record<string, typeof ALUMNOS_MOCK>)

  const [guardados, setGuardados] = useState(registros)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const alumnos = registros[periodo] ??
    ALUMNOS_MOCK.map(a => ({
      ...a,
      calificacion: '',
      observaciones: '',
    }))

  function cambiarPeriodo(valor: string) {
    setPeriodo(valor)
    setMensaje('')
    setError('')
  }

  function cambiarCalificacion(id: number, valor: string) {
    setMensaje('')
    setError('')

    setRegistros(actual => ({
      ...actual,
      [periodo]: alumnos.map(alumno =>
        alumno.id === id
          ? { ...alumno, calificacion: valor }
          : alumno
      ),
    }))
  }

  function esValida(valor: string) {
    return valor.trim() !== '' &&
      Number.isFinite(Number(valor)) &&
      Number(valor) >= 0 &&
      Number(valor) <= 10 && Number.isInteger(Number(valor) * 2)
  }

  function guardar() {
    setMensaje('')

    if (alumnos.some(a => a.calificacion.trim() !== '' && !esValida(a.calificacion))) {
      setError('Corrige las calificaciones invalidas. Puedes dejar pendientes las que aun no has capturado.')
      return
    }

    setError('')
    setGuardados(actual => ({
      ...actual,
      [periodo]: alumnos.map(a => ({ ...a })),
    }))
    setMensaje(`Guardado simulado: ${alumnos.filter(a => esValida(a.calificacion)).length} calificaciones capturadas y ${alumnos.filter(a => a.calificacion.trim() === "").length} pendientes.`)
  }

  function cancelar() {
    setRegistros(actual => ({
      ...actual,
      [periodo]: guardados[periodo] ??
        ALUMNOS_MOCK.map(a => ({
          ...a,
          calificacion: '',
          observaciones: '',
        })),
    }))
    setError('')
    setMensaje('')
  }

  return (
    <section className="registro-calificaciones">
      <header className="rc-encabezado">
        <div>
          <h1>Registro de calificaciones</h1>
          <p>Captura las calificaciones de los alumnos por periodo.</p>
        </div>
        <button type="button" className="rc-primario" onClick={guardar}>
          Guardar calificaciones
        </button>
      </header>

      <div className="rc-demo">Vista preliminar · Datos simulados</div>

      <div className="rc-filtros">
        <label>
          Ciclo escolar
          <select defaultValue="2026-2027">
            <option>2026-2027</option>
          </select>
        </label>

        <label>
          Grado
          <select defaultValue="5°">
            <option>5°</option>
          </select>
        </label>

        <label>
          Grupo
          <select defaultValue="A">
            <option>A</option>
          </select>
        </label>

        <label>
          Materia
          <select defaultValue="Matemáticas">
            <option>Matemáticas</option>
          </select>
        </label>

        <label>
          Periodo
          <select value={periodo} onChange={e => cambiarPeriodo(e.target.value)}>
            <option>1er periodo</option>
            <option>2do periodo</option>
            <option>3er periodo</option>
          </select>
        </label>
      </div>

      <div className="rc-aviso">
        Solo puedes registrar calificaciones para el grupo y la materia asignados a tu perfil docente.
      </div>

      <div className="rc-resumen">
        {[
          ['GRUPO', '5° A'],
          ['MATERIA', 'Matemáticas'],
          ['DOCENTE', 'Elena Cruz Sánchez'],
          ['PERIODO', periodo],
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
              <th>CALIFICACIÓN</th>
              <th>ESTADO</th>
              <th>OBSERVACIONES</th>
            </tr>
          </thead>

          <tbody>
            {alumnos.map((alumno, index) => (
              <tr key={alumno.id}>
                <td>{index + 1}</td>
                <td className="rc-alumno">{alumno.nombre}</td>
                <td>
                  <input
                    aria-label={`Calificación de ${alumno.nombre}`}
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    placeholder="—"
                    value={alumno.calificacion}
                    aria-invalid={alumno.calificacion !== '' && !esValida(alumno.calificacion)}
                    onChange={e => cambiarCalificacion(alumno.id, e.target.value)}
                  />
                </td>
                <td>
                  <span className={
                    esValida(alumno.calificacion)
                      ? 'rc-estado rc-capturada'
                      : alumno.calificacion === ''
                        ? 'rc-estado rc-pendiente'
                        : 'rc-estado rc-invalida'
                  }>
                    {esValida(alumno.calificacion)
                      ? 'Capturada'
                      : alumno.calificacion === ''
                        ? 'Pendiente'
                        : 'Inválida'}
                  </span>
                </td>
                <td className="rc-observaciones">
                  {alumno.observaciones || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rc-paginacion">
        <span>Mostrando 1–{alumnos.length} de {alumnos.length} alumnos</span>
        <div>
          <button type="button" disabled>Anterior</button>
          <button type="button" disabled>Siguiente</button>
        </div>
      </div>

      <div className="rc-aviso">
        <strong>Validación</strong>
        <div>La calificación debe estar entre 0 y 10 y ser múltiplo de 0.5. Puedes dejar campos pendientes.</div>
      </div>

      {error && <div className="rc-error" role="alert">{error}</div>}
      {mensaje && <div className="rc-exito" role="status">{mensaje}</div>}

      <footer className="rc-pie">
        <button type="button" className="rc-secundario" onClick={cancelar}>
          Cancelar
        </button>
        <button type="button" className="rc-primario" onClick={guardar}>
          Guardar calificaciones
        </button>
      </footer>
    </section>
  )
}