import type { Kardex } from '../types/Kardex'
import { UsuarioApiError, solicitarApiConSesion } from '../../usuarios/services/usuariosServicio'

export async function consultarKardex(
  alumnoId: number,
  filtros?: { cicloId?: number; estado?: 'TODOS' | 'APROBADO' | 'EN_CURSO' },
): Promise<Kardex> {
  const parametros = new URLSearchParams()
  if (filtros?.cicloId) parametros.set('cicloId', String(filtros.cicloId))
  if (filtros?.estado) parametros.set('estado', filtros.estado)
  const sufijo = parametros.toString() ? `?${parametros.toString()}` : ''
  const respuesta = await solicitarApiConSesion(`/alumnos/${alumnoId}/kardex${sufijo}`)
  const datos = await respuesta.json().catch(() => ({}))

  if (!respuesta.ok) {
    const mensaje = Array.isArray(datos.message)
      ? datos.message.join(' ')
      : datos.message || `Error HTTP ${respuesta.status}`
    throw new UsuarioApiError(mensaje, respuesta.status)
  }

export async function descargarBoleta(alumnoId: number, cicloId?: number): Promise<Blob> {
  const query = cicloId ? `?cicloId=${cicloId}` : ''
  const respuesta = await solicitarApiConSesion(`/alumnos/${alumnoId}/kardex/boleta${query}`)
  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => ({}))
    throw new UsuarioApiError(datos.message || `Error HTTP ${respuesta.status}`, respuesta.status)
  }
  return respuesta.blob()
}

  return datos as Kardex
}
