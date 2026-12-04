import { useCallback, useEffect, useState } from 'react'
import TablaCicloKardex from '../components/TablaCicloKardex'
import { consultarKardex, descargarBoleta } from '../services/kardexService'
import type { Kardex } from '../types/Kardex'
import '../styles/kardex.css'
import { UsuarioApiError } from '../../usuarios/services/usuariosServicio'

type Propiedades = {
  alumnoId: number
  alVolver?: () => void
  mostrarEncabezadoAlumno?: boolean
}

  async function descargarHistorial(cicloSeleccionado?: number) {
    const documento = await descargarBoleta(alumnoId, cicloSeleccionado)
    const url = URL.createObjectURL(documento)
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = cicloSeleccionado ? 'boleta-del-ciclo.pdf' : 'historial-academico.pdf'
    enlace.click()
    URL.revokeObjectURL(url)
  }

export default function VerKardex({
  alumnoId,
  alVolver,
  mostrarEncabezadoAlumno = true,
}: Propiedades) {
  const [kardex, setKardex] = useState<Kardex | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [sinPermiso, setSinPermiso] = useState(false)
  const [cicloId, setCicloId] = useState<number | undefined>()
  const [estado, setEstado] = useState<'TODOS' | 'APROBADO' | 'EN_CURSO'>('TODOS')

  const cargarKardex = useCallback(() => {
    setCargando(true)
    setError('')
    setSinPermiso(false)
    consultarKardex(alumnoId, { cicloId, estado })
      .then(setKardex)
      .catch((errorCarga: unknown) => {
        setKardex(null)
        if (errorCarga instanceof UsuarioApiError && errorCarga.status === 403) {
          setSinPermiso(true)
        } else {
          setError(
            errorCarga instanceof Error
              ? errorCarga.message
              : 'No fue posible consultar el historial académico.',
          )
        }
      })
      .finally(() => setCargando(false))
  }, [alumnoId, cicloId, estado])

  function volver() {
    alVolver?.()
  }

  useEffect(() => {
    cargarKardex()
  }, [cargarKardex])

  return (
    <main className="pagina-kardex">
      <header className="kardex-encabezado">
        <div>
          {alVolver && (
            <button className="kardex-volver" type="button" onClick={volver}>
              ← Alumnos
            </button>
          )}

          <section className="kardex-resumen" aria-label="Información histórica">
            <h2>Información histórica</h2>
            <p>
              {kardex.resumen.totalCiclos} ciclos: {kardex.resumen.ciclosConcluidos} concluidos,{' '}
              {kardex.resumen.ciclosEnCurso} en curso.
            </p>
          </section>

          <section className="kardex-filtros" aria-label="Filtros del historial">
            <label>
              Ciclo escolar
              <select
                value={cicloId ?? ''}
                onChange={(event) => setCicloId(event.target.value ? Number(event.target.value) : undefined)}
              >
                <option value="">Todos</option>
                {kardex.ciclos.map((ciclo) => (
                  <option value={ciclo.id} key={ciclo.id}>{ciclo.nombre}</option>
                ))}
              </select>
            </label>
            <label>
              Estado académico
              <select value={estado} onChange={(event) => setEstado(event.target.value as typeof estado)}>
                <option value="TODOS">Todos</option>
                <option value="APROBADO">Aprobado</option>
                <option value="EN_CURSO">En curso</option>
              </select>
            </label>
            <button type="button" onClick={cargarKardex}>Consultar</button>
            <button type="button" onClick={() => void descargarHistorial(cicloId)}>
              {cicloId ? 'Ver boleta del ciclo' : 'Descargar historial'}
            </button>
          </section>

          <h2>Trayectoria académica</h2>
          <h1>Kardex académico</h1>
          <p>Consulta el historial académico completo del alumno.</p>
        </div>
      </header>

      {cargando && (
        <p className="kardex-estado" aria-live="polite">
          Cargando historial académico…
        </p>
      )}

      {!cargando && sinPermiso && (
        <p className="kardex-estado kardex-estado--error" role="alert">
          No tienes permiso para consultar este historial
        </p>
      )}

      {!cargando && !sinPermiso && error && (
        <div className="kardex-estado kardex-estado--error" role="alert">
          <span>{error}</span>
          <button
            className="kardex-reintentar"
            type="button"
            onClick={cargarKardex}
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !sinPermiso && !error && kardex && (
        <>
          {mostrarEncabezadoAlumno && (
            <section className="kardex-alumno" aria-label="Datos del alumno">
              <span>Alumno</span>
              <strong>{kardex.alumno.nombre}</strong>
              <dl className="kardex-alumno__datos">
                <div>
                  <dt>Matrícula</dt>
                  <dd>{kardex.alumno.matricula}</dd>
                </div>
                <div>
                  <dt>Grupo</dt>
                  <dd>{kardex.alumno.grupo ?? 'Sin grupo asignado'}</dd>
                </div>
              </dl>
            </section>
          )}

          {kardex.ciclos.length === 0 ? (
            <p className="kardex-estado">
              Este alumno aún no tiene historial académico
            </p>
          ) : (
            kardex.ciclos.map((ciclo) => (
              <section className="kardex-ciclo" key={ciclo.id}>
                <div className="kardex-ciclo__encabezado">
                  <strong>{ciclo.nombre}</strong>
                  <span>{ciclo.estado === 'EN_CURSO' ? 'En curso' : 'Concluido'}</span>
                </div>
                <TablaCicloKardex ciclo={ciclo} />
              </section>
            ))
          )}
        </>
      )}
    </main>
  )
}
