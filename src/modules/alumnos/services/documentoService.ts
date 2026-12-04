import type { DocumentoAlumno } from '../types/documentos'
import { solicitarApiConSesion } from '../../usuarios/services/usuariosServicio'

const ESCUELA_ID = 1

export async function listarDocumentos(alumnoId: number): Promise<DocumentoAlumno[]> {
  const response = await solicitarApiConSesion(`/documentos?alumnoId=${alumnoId}&escuelaId=${ESCUELA_ID}`)
  if (!response.ok) throw new Error('No fue posible consultar el expediente.')
  return (await response.json()) as DocumentoAlumno[]
}

export async function subirDocumento(alumnoId: number, tipo: string, archivo: File): Promise<DocumentoAlumno> {
  const formData = new FormData()
  formData.append('alumnoId', String(alumnoId))
  formData.append('tipo', tipo)
  formData.append('archivo', archivo)
  const response = await solicitarApiConSesion(`/documentos?escuelaId=${ESCUELA_ID}`, { method: 'POST', body: formData })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null
    throw new Error(body?.message ?? (response.status === 413 ? 'El documento no puede superar 5 MB.' : 'No fue posible adjuntar el documento.'))
  }
  return (await response.json()) as DocumentoAlumno
}

export async function eliminarDocumento(id: number): Promise<void> {
  const response = await solicitarApiConSesion(`/documentos/${id}?escuelaId=${ESCUELA_ID}`, { method: 'DELETE' })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null
    const message = Array.isArray(body?.message) ? body.message.join(' ') : body?.message
    throw new Error(message ?? `No fue posible eliminar el documento (HTTP ${response.status}).`)
  }
}

async function obtenerDocumentoUrl(id: number): Promise<string> {
  const response = await solicitarApiConSesion(
    `/documentos/${id}/contenido?escuelaId=${ESCUELA_ID}`,
  )
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null
    throw new Error(body?.message ?? 'No fue posible abrir el documento.')
  }
  return URL.createObjectURL(await response.blob())
}

export async function abrirDocumento(id: number): Promise<void> {
  const ventana = window.open('about:blank', '_blank')
  if (!ventana) throw new Error('El navegador bloqueó la ventana del documento.')

  try {
    const url = await obtenerDocumentoUrl(id)
    ventana.location.href = url
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (error) {
    ventana.close()
    throw error
  }
}

export async function descargarDocumento(
  id: number,
  nombreArchivo: string,
): Promise<void> {
  const url = await obtenerDocumentoUrl(id)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombreArchivo
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
