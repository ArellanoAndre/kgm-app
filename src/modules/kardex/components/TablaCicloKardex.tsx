import type { CicloKardex } from '../types/Kardex'

type Propiedades = {
  ciclo: CicloKardex
}

function ordenarPeriodos(periodos: string[]): string[] {
  return [...new Set(periodos)].sort((a, b) =>
    a.localeCompare(b, 'es', { numeric: true }),
  )
}

function formatoCalificacion(valor: number | undefined): string {
  return valor === undefined ? '—' : String(valor)
}

export default function TablaCicloKardex({ ciclo }: Propiedades) {
  const periodos = ordenarPeriodos(
    ciclo.materias.flatMap((materia) =>
      materia.calificaciones.map((calificacion) => calificacion.periodo),
    ),
  )

  return (
    <section className="kardex-ciclo" aria-labelledby={`kardex-ciclo-${ciclo.id}`}>
      <header className="kardex-ciclo__encabezado">
        <div>
          <h2 id={`kardex-ciclo-${ciclo.id}`}>{ciclo.nombre}</h2>
          <p>
            {new Date(ciclo.fechaInicio).toLocaleDateString('es-MX')} —{' '}
            {new Date(ciclo.fechaFin).toLocaleDateString('es-MX')}
          </p>
        </div>
        <div className="kardex-ciclo__promedio">
          <span>Promedio general</span>
          <strong>{ciclo.promedioGeneral.toFixed(2)}</strong>
        </div>
      </header>

      <div className="kardex-tabla__desplazamiento">
        <table className="kardex-tabla">
          <caption className="kardex-tabla__caption">
            Materias y calificaciones del ciclo {ciclo.nombre}
          </caption>
          <thead>
            <tr>
              <th scope="col">Materia</th>
              {periodos.map((periodo) => (
                <th scope="col" key={periodo}>
                  Periodo {periodo}
                </th>
              ))}
              <th scope="col">Promedio</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {ciclo.materias.map((materia) => (
              <tr key={materia.id}>
                <th scope="row">
                  <span>{materia.nombre}</span>
                  <small>{materia.clave}</small>
                </th>
                {periodos.map((periodo) => {
                  const calificacion = materia.calificaciones.find(
                    (item) => item.periodo === periodo,
                  )
                  const valor = calificacion?.valor

                  return (
                    <td
                      className={valor !== undefined && valor < 6 ? 'kardex-calificacion--baja' : ''}
                      key={`${materia.id}-${periodo}`}
                    >
                      {formatoCalificacion(valor)}
                    </td>
                  )
                })}
                <td className={materia.promedio < 6 ? 'kardex-calificacion--baja' : ''}>
                  {materia.promedio.toFixed(2)}
                </td>
                <td>{materia.promedio >= 6 ? 'Acreditada' : 'No acreditada'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
