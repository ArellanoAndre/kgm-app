import type { CrearTutor, Tutor } from '../types/Tutor'
import { solicitarApiConSesion } from '../../usuarios/services/usuariosServicio'

const ESCUELA_ID = Number(import.meta.env.VITE_ESCUELA_ID ?? 1)

export class TutorApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'TutorApiError'
    this.status = status
  }

export async function asociarTutorExistente(
  tutorId: number,
  alumnoId: number,
  parentesco: string,
): Promise<Tutor> {
  const params = new URLSearchParams({ escuelaId: String(ESCUELA_ID) })
  const response = await solicitarApiConSesion(`/tutores/${tutorId}/alumnos?${params}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ alumnoId, parentesco, esPrincipal: true }),
  })
  return respuesta<Tutor>(response)
}
}

async function respuesta<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = `Error HTTP ${response.status}`
    try {
      const body = (await response.json()) as { message?: string | string[] }
      message = Array.isArray(body.message) ? body.message.join(' ') : body.message ?? message
    } catch {
      // La API puede responder sin JSON en errores inesperados.
    }
    throw new TutorApiError(response.status, message)
  }
  return (await response.json()) as T
}

export async function crearTutor(datos: Omit<CrearTutor, 'escuelaId'>): Promise<Tutor> {
  const response = await solicitarApiConSesion('/tutores', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...datos, escuelaId: ESCUELA_ID }),
  })
  return respuesta<Tutor>(response)
}

export async function consultarTutores(search = ''): Promise<Tutor[]> {
  const params = new URLSearchParams({ escuelaId: String(ESCUELA_ID) })
  if (search.trim()) params.set('search', search.trim())
  const response = await solicitarApiConSesion(`/tutores?${params.toString()}`)
  return respuesta<Tutor[]>(response)
}
