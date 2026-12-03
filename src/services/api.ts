import { solicitarApiConSesion } from '../modules/usuarios/services/usuariosServicio'

const ESCUELA_ID_CONFIGURADA = Number(import.meta.env.VITE_ESCUELA_ID);
export const ESCUELA_ID =
  Number.isInteger(ESCUELA_ID_CONFIGURADA) && ESCUELA_ID_CONFIGURADA > 0
    ? ESCUELA_ID_CONFIGURADA
    : 1;

export async function clienteApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  const res = await solicitarApiConSesion(endpoint, { ...options, headers })

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const mensaje = Array.isArray(data.message)
      ? data.message.join(' ')
      : data.message || `Error HTTP ${res.status}`;
    throw new Error(mensaje);
  }

  return data as T;
}