export type RolUsuarioApi = 'ADMINISTRADOR' | 'DOCENTE' | 'TUTOR'

export type SesionUsuario = {
  id: number
  escuelaId: number
  email: string
  rol: RolUsuarioApi
  nombre: string
  foto: string | null
}


export type EstadoUsuarioApi = 'ACTIVO' | 'INACTIVO'

export type UsuarioResumen = {
  id: number
  nombre: string
  email: string
  rol: RolUsuarioApi
  estado: EstadoUsuarioApi
  createdAt: string | null
  sesionAnteriorRevocada?: boolean
}

export type RolCatalogo = {
  id: RolUsuarioApi
  nombre: string
  descripcion: string
}

export type FiltrosUsuarios = {
  rol?: RolUsuarioApi
  estado?: EstadoUsuarioApi
  buscar?: string
}

export type PerfilDisponible = {
  id: number
  nombreCompleto: string
  correo: string
  curp: string | null
  telefono: string | null
  foto: string | null
}

export type UsuarioCreado = {
  id: number
  escuelaId: number
  email: string
  rol: RolUsuarioApi
  createdAt: string | null
}

export type DatosCreacionUsuario =
  | {
      rol: 'ADMINISTRADOR'
      nombre: string
      email: string
      telefono: string
      password: string
      foto: File | null
    }
  | {
      rol: 'DOCENTE' | 'TUTOR'
      perfilId: number
      password: string
    }

export class UsuarioApiError extends Error {
  readonly status: number

  constructor(
    message: string,
    status: number,
  ) {
    super(message)
    this.name = 'UsuarioApiError'
    this.status = status
  }
}

type RespuestaSesion = {
  accessToken: string
  tokenType: string
  expiresIn: number
  usuario: SesionUsuario
}

const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ??
  'http://localhost:3000'

const CREDENCIALES: RequestCredentials = 'include'
const CABECERA_PORTAL = { 'X-KGM-Portal': 'admin' }

const MENSAJE_SIN_CONEXION =
  'No fue posible conectar con la API. Comprueba que esté disponible.'

let tokenAcceso: string | null = null
let sesionActual: SesionUsuario | null = null

function limpiarSesion(): void {
  tokenAcceso = null
  sesionActual = null
}

function aplicarSesion(body: RespuestaSesion): SesionUsuario {
  tokenAcceso = body.accessToken
  sesionActual = {
    ...body.usuario,
    foto: body.usuario.foto
      ? body.usuario.foto.startsWith('http')
        ? body.usuario.foto
        : `${API_URL}${body.usuario.foto.startsWith('/') ? '' : '/'}${body.usuario.foto}`
      : null,
  }
  return sesionActual
}

async function procesarError(response: Response): Promise<never> {
  let message = `Error HTTP ${response.status}`
  try {
    const body = (await response.json()) as {
      message?: string | string[]
    }
    message = Array.isArray(body.message)
      ? body.message.join(' ')
      : body.message ?? message
  } catch {
    message = `Error HTTP ${response.status}: la API no devolvió un mensaje válido.`
  }
  throw new UsuarioApiError(message, response.status)
}

async function renovarSesion(): Promise<SesionUsuario> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: CREDENCIALES,
      headers: CABECERA_PORTAL,
    })
  } catch {
    limpiarSesion()
    throw new UsuarioApiError(MENSAJE_SIN_CONEXION, 0)
  }

  if (!response.ok) {
    limpiarSesion()
    return procesarError(response)
  }

  const body = (await response.json()) as RespuestaSesion
  return aplicarSesion(body)
}

async function solicitarConSesion(
  ruta: string,
  init: RequestInit = {},
): Promise<Response> {
  if (!tokenAcceso) {
    await renovarSesion()
  }
  if (!tokenAcceso) {
    throw new UsuarioApiError('La sesión expiró. Inicia sesión de nuevo.', 401)
  }

  const ejecutar = (token: string): Promise<Response> => {
    const headers = new Headers(init.headers)
    headers.set('Authorization', `Bearer ${token}`)
    return fetch(`${API_URL}${ruta}`, {
      ...init,
      credentials: CREDENCIALES,
      headers,
    })
  }

  let response: Response
  try {
    response = await ejecutar(tokenAcceso)
  } catch {
    throw new UsuarioApiError(MENSAJE_SIN_CONEXION, 0)
  }

  if (response.status !== 401) return response

  await renovarSesion()
  if (!tokenAcceso) {
    throw new UsuarioApiError('La sesión expiró. Inicia sesión de nuevo.', 401)
  }

  try {
    return await ejecutar(tokenAcceso)
  } catch {
    throw new UsuarioApiError(MENSAJE_SIN_CONEXION, 0)
  }
}

export function solicitarApiConSesion(
  ruta: string,
  init: RequestInit = {},
): Promise<Response> {
  return solicitarConSesion(ruta, init)
}

export function obtenerSesionUsuario(): SesionUsuario | null {
  return sesionActual
}

export async function restaurarSesionUsuario(): Promise<SesionUsuario | null> {
  if (sesionActual) return sesionActual
  try {
    return await renovarSesion()
  } catch {
    return null
  }
}

export async function cerrarSesionUsuario(): Promise<void> {
  await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: CREDENCIALES,
    headers: CABECERA_PORTAL,
  }).catch(() => undefined)
  limpiarSesion()
}

export async function iniciarSesionUsuario(
  email: string,
  password: string,
): Promise<SesionUsuario> {
  let response: Response
  try {
    response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      credentials: CREDENCIALES,
      headers: {
        'Content-Type': 'application/json',
        ...CABECERA_PORTAL,
      },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    })
  } catch {
    throw new UsuarioApiError(MENSAJE_SIN_CONEXION, 0)
  }

  if (!response.ok) return procesarError(response)

  const body = (await response.json()) as RespuestaSesion
  return aplicarSesion(body)
}

export async function obtenerPerfilesDisponibles(
  rol: 'DOCENTE' | 'TUTOR',
): Promise<PerfilDisponible[]> {
  const response = await solicitarConSesion(
    `/usuarios/opciones?rol=${encodeURIComponent(rol)}`,
  )
  if (!response.ok) return procesarError(response)

  const perfiles = (await response.json()) as PerfilDisponible[]
  return perfiles.map((perfil) => ({
    ...perfil,
    foto: perfil.foto
      ? perfil.foto.startsWith('http')
        ? perfil.foto
        : `${API_URL}${perfil.foto}`
      : null,
  }))
}

export async function crearUsuario(
  datos: DatosCreacionUsuario,
): Promise<UsuarioCreado> {
  let response: Response

  if (datos.rol === 'ADMINISTRADOR') {
    const body = new FormData()
    body.set('rol', datos.rol)
    body.set('nombre', datos.nombre)
    body.set('email', datos.email.trim().toLowerCase())
    body.set('telefono', datos.telefono)
    body.set('password', datos.password)
    if (datos.foto) body.set('foto', datos.foto)

    response = await solicitarConSesion('/usuarios', {
      method: 'POST',
      body,
    })
  } else {
    response = await solicitarConSesion('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    })
  }

  if (!response.ok) return procesarError(response)
  return (await response.json()) as UsuarioCreado
}

export async function obtenerCatalogoRoles(): Promise<RolCatalogo[]> {
  const response = await solicitarConSesion('/usuarios/roles')
  if (!response.ok) return procesarError(response)
  return (await response.json()) as RolCatalogo[]
}

export async function listarUsuarios(
  filtros: FiltrosUsuarios = {},
): Promise<UsuarioResumen[]> {
  const params = new URLSearchParams()
  if (filtros.rol) params.set('rol', filtros.rol)
  if (filtros.estado) params.set('estado', filtros.estado)
  if (filtros.buscar?.trim()) params.set('buscar', filtros.buscar.trim())

  const query = params.toString()
  const response = await solicitarConSesion(`/usuarios${query ? `?${query}` : ''}`)
  if (!response.ok) return procesarError(response)
  return (await response.json()) as UsuarioResumen[]
}

export async function actualizarRolUsuario(
  usuarioId: number,
  rol: RolUsuarioApi,
): Promise<UsuarioResumen> {
  const response = await solicitarConSesion(`/usuarios/${usuarioId}/rol`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rol }),
  })
  if (!response.ok) return procesarError(response)
  return (await response.json()) as UsuarioResumen
}

export async function actualizarEstadoUsuario(
  usuarioId: number,
  activo: boolean,
): Promise<UsuarioResumen> {
  const response = await solicitarConSesion(`/usuarios/${usuarioId}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ activo }),
  })
  if (!response.ok) return procesarError(response)
  return (await response.json()) as UsuarioResumen
}

