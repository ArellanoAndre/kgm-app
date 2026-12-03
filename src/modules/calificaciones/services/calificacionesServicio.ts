import { solicitarApiConSesion } from '../../usuarios/services/usuariosServicio'

export type PeriodoEvaluacion = {
  id: number
  numero: number
  nombre: string
  abierto: boolean
}

export type AsignacionCalificaciones = {
  id: number
  cicloId: number
  ciclo: string
  grado: string
  grupoId: number
  grupo: string
  materiaId: number
  materia: string
  docente: string
  periodos: PeriodoEvaluacion[]
}

export type OpcionesCalificaciones = {
  asignaciones: AsignacionCalificaciones[]
}

export type AlumnoCalificacion = {
  id: number
  nombre: string
  actual: number | null
  observaciones: string
}

export type ConsultaCalificaciones = {
  asignacion: Pick<
    AsignacionCalificaciones,
    'id' | 'ciclo' | 'grado' | 'grupo' | 'materia' | 'docente'
  >
  periodo: PeriodoEvaluacion
  alumnos: AlumnoCalificacion[]
}

export type CambioCalificacion = {
  id: number
  alumno: string
  anterior: number | null
  nueva: number | null
  observacionesAnteriores: string | null
  observacionesNuevas: string | null
  usuario: string
  fecha: string | null
}

type RespuestaError = {
  message?: string | string[]
}

async function procesarRespuesta<T>(respuesta: Response): Promise<T> {
  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`
    try {
      const cuerpo = (await respuesta.json()) as RespuestaError
      mensaje = Array.isArray(cuerpo.message)
        ? cuerpo.message.join(' ')
        : cuerpo.message ?? mensaje
    } catch {
      mensaje = `Error HTTP ${respuesta.status}: la API no devolvió un mensaje válido.`
    }
    throw new Error(mensaje)
  }
  return (await respuesta.json()) as T
}

export async function obtenerOpcionesCalificaciones(): Promise<AsignacionCalificaciones[]> {
  const respuesta = await solicitarApiConSesion('/calificaciones/opciones')
  const cuerpo = await procesarRespuesta<OpcionesCalificaciones>(respuesta)
  return cuerpo.asignaciones
}

export async function consultarCalificaciones(
  asignacionId: number,
  periodoId: number,
): Promise<ConsultaCalificaciones> {
  const respuesta = await solicitarApiConSesion(
    `/calificaciones/asignaciones/${asignacionId}/periodos/${periodoId}`,
  )
  return procesarRespuesta<ConsultaCalificaciones>(respuesta)
}

export async function consultarHistorialCalificaciones(
  asignacionId: number,
  periodoId: number,
): Promise<CambioCalificacion[]> {
  const respuesta = await solicitarApiConSesion(
    `/calificaciones/asignaciones/${asignacionId}/periodos/${periodoId}/historial`,
  )
  return procesarRespuesta<CambioCalificacion[]>(respuesta)
}

export async function guardarCalificaciones(
  asignacionId: number,
  periodoId: number,
  calificaciones: Array<{
    alumnoId: number
    valor: number | null
    observaciones: string
  }>,
): Promise<{ actualizadas: number; mensaje: string }> {
  const respuesta = await solicitarApiConSesion(
    `/calificaciones/asignaciones/${asignacionId}/periodos/${periodoId}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ calificaciones }),
    },
  )
  return procesarRespuesta<{ actualizadas: number; mensaje: string }>(
    respuesta,
  )
}

export async function cambiarEstadoPeriodo(
  asignacionId: number,
  periodoId: number,
  abierto: boolean,
): Promise<{ id: number; abierto: boolean; mensaje: string }> {
  const respuesta = await solicitarApiConSesion(
    `/calificaciones/asignaciones/${asignacionId}/periodos/${periodoId}/estado`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ abierto }),
    },
  )
  return procesarRespuesta<{ id: number; abierto: boolean; mensaje: string }>(
    respuesta,
  )
}
