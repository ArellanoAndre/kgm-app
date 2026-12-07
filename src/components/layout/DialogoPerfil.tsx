import { useState, type FormEvent } from 'react'
import type { SesionUsuario } from '../../modules/usuarios/services/usuariosServicio'
import './DialogoPerfil.css'

type PropiedadesDialogoPerfil = {
  abierto: boolean
  sesion: SesionUsuario | null
  alCerrar: () => void
  alIniciarSesion: (email: string, password: string) => Promise<void>
  alCerrarSesion: () => Promise<void>
}

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toLocaleUpperCase()
}

export default function DialogoPerfil({
  abierto,
  sesion,
  alCerrar,
  alIniciarSesion,
  alCerrarSesion,
}: PropiedadesDialogoPerfil) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [procesando, setProcesando] = useState(false)

  if (!abierto) return null

  async function manejarInicioSesion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError('')
    setProcesando(true)
    try {
      await alIniciarSesion(email, password)
      setPassword('')
    } catch (error: unknown) {
      setError(
        error instanceof Error ? error.message : 'No fue posible iniciar sesión.',
      )
    } finally {
      setProcesando(false)
    }
  }

  async function manejarCierreSesion() {
    setProcesando(true)
    try {
      await alCerrarSesion()
      setEmail('')
      setPassword('')
      setError('')
      alCerrar()
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div
      className="dialogo-perfil__fondo"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) alCerrar()
      }}
    >
      <section
        aria-labelledby="dialogo-perfil-titulo"
        aria-modal="true"
        className="dialogo-perfil"
        role="dialog"
      >
        <button
          aria-label="Cerrar"
          className="dialogo-perfil__cerrar"
          onClick={alCerrar}
          type="button"
        >
          ×
        </button>

        {sesion ? (
          <div className="dialogo-perfil__cuenta">
            <div className="dialogo-perfil__avatar">
              {sesion.foto ? (
                <img alt="" src={sesion.foto} />
              ) : (
                <span>{iniciales(sesion.nombre)}</span>
              )}
            </div>
            <h2 id="dialogo-perfil-titulo">Tu cuenta</h2>
            <strong>{sesion.nombre}</strong>
            <span>{sesion.email}</span>
            <small>{sesion.rol}</small>
            <button
              className="dialogo-perfil__boton dialogo-perfil__boton--secundario"
              disabled={procesando}
              onClick={() => void manejarCierreSesion()}
              type="button"
            >
              {procesando ? 'Cerrando sesión…' : 'Cerrar sesión'}
            </button>
          </div>
        ) : (
          <>
            <h2 id="dialogo-perfil-titulo">Iniciar sesión</h2>
            <p>Ingresa con la cuenta registrada en la plataforma.</p>
            <form className="dialogo-perfil__formulario" onSubmit={manejarInicioSesion}>
              <label>
                <span>Correo institucional</span>
                <input
                  autoComplete="username"
                  autoFocus
                  onChange={(evento) => setEmail(evento.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label>
                <span>Contraseña</span>
                <input
                  autoComplete="current-password"
                  onChange={(evento) => setPassword(evento.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </label>
              {error && (
                <p className="dialogo-perfil__error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="dialogo-perfil__boton"
                disabled={procesando}
                type="submit"
              >
                {procesando ? 'Validando…' : 'Iniciar sesión'}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  )
}
