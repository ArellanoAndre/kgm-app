import { useEffect, useMemo, useRef, useState } from 'react'
import {
  actualizarRolUsuario,
  actualizarEstadoUsuario,
  listarUsuarios,
  obtenerCatalogoRoles,
  UsuarioApiError,
  type EstadoUsuarioApi,
  type RolCatalogo,
  type RolUsuarioApi,
  type SesionUsuario,
  type UsuarioResumen,
} from '../services/usuariosServicio'
import '../styles/usuariosRegistro.css'
import '../styles/gestionRoles.css'
import ModalConfirmarEstado from '../components/ModalConfirmarEstado'

const ETIQUETA_ROL: Record<RolUsuarioApi, string> = {
  ADMINISTRADOR: 'Administrador',
  DOCENTE: 'Docente',
  TUTOR: 'Padre / Tutor',
}

type EstadoFiltro = '' | EstadoUsuarioApi
type RolFiltro = '' | RolUsuarioApi

type PropiedadesGestionRoles = {
  sesion: SesionUsuario | null
  restaurandoSesion: boolean
  alSesionExpirada: () => void
}

export default function GestionRoles({
  sesion,
  restaurandoSesion,
  alSesionExpirada,
}: PropiedadesGestionRoles) {
  const [usuarios, setUsuarios] = useState<UsuarioResumen[]>([])
  const [roles, setRoles] = useState<RolCatalogo[]>([])
  const [rolesEditados, setRolesEditados] = useState<Record<number, RolUsuarioApi>>({})
  const [buscar, setBuscar] = useState('')
  const [rolFiltro, setRolFiltro] = useState<RolFiltro>('')
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoFiltro>('')
  const [cargando, setCargando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [usuarioPendiente, setUsuarioPendiente] = useState<UsuarioResumen | null>(null)
  const [accionPendiente, setAccionPendiente] = useState<'activar' | 'desactivar' | null>(null)
  const botonOrigenRef = useRef<HTMLButtonElement | null>(null)

  function cambiarEstado(usuario: UsuarioResumen, boton: HTMLButtonElement) {
    const activar = usuario.estado === 'INACTIVO'

    if (!activar && sesion?.id === usuario.id) {
      setError('No puedes desactivar tu propia cuenta.')
      setMensaje('')
      return
    }

    botonOrigenRef.current = boton
    setUsuarioPendiente(usuario)
    setAccionPendiente(activar ? 'activar' : 'desactivar')
  }

  async function confirmarEstado() {
    if (!usuarioPendiente || !accionPendiente) return
    const usuario = usuarioPendiente
    const activar = accionPendiente === 'activar'

    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      const actualizado = await actualizarEstadoUsuario(usuario.id, activar)
      setUsuarios((actuales) =>
        actuales.map((item) =>
          item.id === usuario.id ? actualizado : item,
        ),
      )
      setMensaje(
        `La cuenta de ${actualizado.nombre} fue ${
          activar ? 'activada' : 'desactivada'
        } correctamente.`,
      )
    } catch (e: unknown) {
      if (e instanceof UsuarioApiError && e.status === 401) {
        alSesionExpirada()
      }
      setError(
        e instanceof Error
          ? e.message
          : `No fue posible ${accion} la cuenta.`,
      )
    } finally {
      setGuardando(false)
      setUsuarioPendiente(null)
      setAccionPendiente(null)
      requestAnimationFrame(() => botonOrigenRef.current?.focus())
    }
  }

  async function cargarDatos() {
    if (sesion?.rol !== 'ADMINISTRADOR') return

    setCargando(true)
    setError('')
    try {
      const [catalogo, listado] = await Promise.all([
        obtenerCatalogoRoles(),
        listarUsuarios({
          rol: rolFiltro || undefined,
          estado: estadoFiltro || undefined,
          buscar: buscar || undefined,
        }),
      ])
      setRoles(catalogo)
      setUsuarios(listado)
      setRolesEditados(
        Object.fromEntries(listado.map((usuario) => [usuario.id, usuario.rol])),
      )
    } catch (e: unknown) {
      if (e instanceof UsuarioApiError && e.status === 401) {
        alSesionExpirada()
      }
      setError(
        e instanceof Error
          ? e.message
          : 'No fue posible cargar los usuarios.',
      )
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    if (sesion?.rol === 'ADMINISTRADOR') void cargarDatos()
    // La carga inicial usa los filtros vacíos; las búsquedas posteriores se ejecutan con el botón Buscar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sesion])

  const hayCambios = useMemo(
    () =>
      usuarios.some(
        (usuario) =>
          rolesEditados[usuario.id] &&
          rolesEditados[usuario.id] !== usuario.rol,
      ),
    [usuarios, rolesEditados],
  )

  function cambiarRol(usuarioId: number, rol: RolUsuarioApi) {
    setRolesEditados((actual) => ({ ...actual, [usuarioId]: rol }))
    setMensaje('')
    setError('')
  }

  function cancelarCambios() {
    setRolesEditados(
      Object.fromEntries(usuarios.map((usuario) => [usuario.id, usuario.rol])),
    )
    setMensaje('Cambios descartados.')
    setError('')
  }

  async function guardarUsuario(usuario: UsuarioResumen) {
    const nuevoRol = rolesEditados[usuario.id] ?? usuario.rol
    if (nuevoRol === usuario.rol) return

    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      const actualizado = await actualizarRolUsuario(usuario.id, nuevoRol)
      setUsuarios((actuales) =>
        actuales.map((item) =>
          item.id === usuario.id ? actualizado : item,
        ),
      )
      setRolesEditados((actuales) => ({
        ...actuales,
        [usuario.id]: actualizado.rol,
      }))
      setMensaje('Los roles fueron actualizados correctamente.')

      // Si el administrador cambia su propio rol, el backend revoca su token.
      // Reflejamos ese cambio inmediatamente también en el frontend.
      if (sesion?.id === usuario.id && actualizado.rol !== 'ADMINISTRADOR') {
        alSesionExpirada()
      }
    } catch (e: unknown) {
      if (e instanceof UsuarioApiError && e.status === 401) {
        alSesionExpirada()
      }
      setError(
        e instanceof Error
          ? e.message
          : 'No fue posible actualizar el rol.',
      )
    } finally {
      setGuardando(false)
    }
  }

  async function guardarTodos() {
    const pendientes = usuarios.filter((usuario) => {
      const rol = rolesEditados[usuario.id]
      return rol && rol !== usuario.rol
    })
    if (!pendientes.length) return

    setGuardando(true)
    setError('')
    setMensaje('')
    try {
      // Actualiza primero a los demás usuarios y deja al usuario autenticado al
      // final. Si cambia su propio rol, el token se revoca en ese momento sin
      // impedir que se guarden los cambios anteriores.
      const ordenados = [
        ...pendientes.filter((usuario) => usuario.id !== sesion?.id),
        ...pendientes.filter((usuario) => usuario.id === sesion?.id),
      ]
      const actualizados: UsuarioResumen[] = []
      for (const usuario of ordenados) {
        actualizados.push(
          await actualizarRolUsuario(
            usuario.id,
            rolesEditados[usuario.id] ?? usuario.rol,
          ),
        )
      }

      const mapa = new Map(
        actualizados.map((usuario) => [usuario.id, usuario]),
      )
      setUsuarios((actuales) =>
        actuales.map((usuario) => mapa.get(usuario.id) ?? usuario),
      )
      setRolesEditados((actuales) => {
        const siguiente = { ...actuales }
        for (const usuario of actualizados) {
          siguiente[usuario.id] = usuario.rol
        }
        return siguiente
      })
      setMensaje('Los roles fueron actualizados correctamente.')

      const propio = actualizados.find((usuario) => usuario.id === sesion?.id)
      if (propio && propio.rol !== 'ADMINISTRADOR') {
        alSesionExpirada()
      }
    } catch (e: unknown) {
      if (e instanceof UsuarioApiError && e.status === 401) {
        alSesionExpirada()
      }
      setError(
        e instanceof Error
          ? e.message
          : 'No fue posible actualizar los roles.',
      )
    } finally {
      setGuardando(false)
    }
  }

  if (restaurandoSesion && !sesion) {
    return (
      <section aria-labelledby="gestion-roles-titulo" className="pagina-usuarios">
        <header className="pagina-usuarios__encabezado">
          <div>
            <p className="pagina-usuarios__ceja">Usuarios / Roles</p>
            <h1 id="gestion-roles-titulo">Asignación y gestión de roles</h1>
          </div>
        </header>
        <div className="usuario-panel">
          <div className="usuario-panel__titulo">
            <div>
              <h2>Verificando sesión…</h2>
              <p>Comprobando si ya hay una sesión activa.</p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (!sesion) {
    return (
      <section aria-labelledby="gestion-roles-titulo" className="pagina-usuarios">
        <header className="pagina-usuarios__encabezado">
          <div>
            <p className="pagina-usuarios__ceja">Usuarios / Roles</p>
            <h1 id="gestion-roles-titulo">Asignación y gestión de roles</h1>
          </div>
        </header>
        <div className="usuario-aviso" role="status">
          <strong>Inicia sesión para continuar</strong>
          <p>
            Abre el icono de perfil en la barra superior para iniciar sesión
            con una cuenta de administrador.
          </p>
        </div>
      </section>
    )
  }

  if (sesion.rol !== 'ADMINISTRADOR') {
    return (
      <section aria-labelledby="gestion-roles-titulo" className="pagina-usuarios">
        <header className="pagina-usuarios__encabezado">
          <div>
            <p className="pagina-usuarios__ceja">Usuarios / Roles</p>
            <h1 id="gestion-roles-titulo">Asignación y gestión de roles</h1>
          </div>
        </header>
        <div className="usuario-aviso" role="status">
          <strong>Acceso restringido</strong>
          <p>
            Esta sección requiere una cuenta de administrador escolar.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="gestion-roles-titulo" className="pagina-usuarios">
      <header className="pagina-usuarios__encabezado gestion-roles__encabezado">
        <div>
          <p className="pagina-usuarios__ceja">Usuarios / Roles</p>
          <h1 id="gestion-roles-titulo">Asignación y gestión de roles</h1>
          <p>
            Consulta el rol actual de cada usuario y modifica sus privilegios
            dentro de la escuela.
          </p>
        </div>
        <button
          className="usuario-boton usuario-boton--primario"
          disabled={!hayCambios || guardando}
          onClick={() => void guardarTodos()}
          type="button"
        >
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </header>

      <div className="roles-resumen">
        {roles.map((rol) => (
          <article className="roles-resumen__tarjeta" key={rol.id}>
            <span aria-hidden="true">{rol.nombre[0]}</span>
            <div>
              <h2>{rol.nombre}</h2>
              <p>{rol.descripcion}</p>
            </div>
          </article>
        ))}
      </div>

      <form
        className="gestion-roles__filtros"
        onSubmit={(e) => {
          e.preventDefault()
          void cargarDatos()
        }}
      >
        <label>
          <span>Buscar usuario</span>
          <input
            placeholder="Nombre o correo"
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
          />
        </label>
        <label>
          <span>Rol</span>
          <select
            value={rolFiltro}
            onChange={(e) => setRolFiltro(e.target.value as RolFiltro)}
          >
            <option value="">Todos</option>
            <option value="ADMINISTRADOR">Administrador</option>
            <option value="DOCENTE">Docente</option>
            <option value="TUTOR">Padre / Tutor</option>
          </select>
        </label>
        <label>
          <span>Estado</span>
          <select
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value as EstadoFiltro)}
          >
            <option value="">Todos</option>
            <option value="ACTIVO">Activo</option>
            <option value="INACTIVO">Inactivo</option>
          </select>
        </label>
        <button
          className="usuario-boton usuario-boton--secundario"
          disabled={cargando}
          type="submit"
        >
          {cargando ? 'Buscando…' : 'Buscar'}
        </button>
      </form>

      {error && (
        <p className="usuario-mensaje usuario-mensaje--error" role="alert">
          {error}
        </p>
      )}
      {mensaje && (
        <p className="usuario-mensaje usuario-mensaje--exito" role="status">
          {mensaje}
        </p>
      )}

      <div className="gestion-roles__tabla-contenedor">
        <table className="gestion-roles__tabla">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Correo</th>
              <th>Rol actual</th>
              <th>Rol nuevo</th>
              <th scope="col">Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {!cargando && usuarios.length === 0 && (
              <tr>
                <td colSpan={6} className="gestion-roles__vacio">
                  No se encontraron usuarios con los filtros seleccionados.
                </td>
              </tr>
            )}
            {usuarios.map((usuario) => {
              const rolNuevo = rolesEditados[usuario.id] ?? usuario.rol
              const modificado = rolNuevo !== usuario.rol
              return (
                <tr key={usuario.id}>
                  <td>
                    <strong>{usuario.nombre}</strong>
                  </td>
                  <td>{usuario.email}</td>
                  <td>
                    <span
                      className={`gestion-roles__badge gestion-roles__badge--${usuario.rol.toLowerCase()}`}
                    >
                      {ETIQUETA_ROL[usuario.rol]}
                    </span>
                  </td>
                  <td>
                    <select
                      aria-label={`Rol nuevo de ${usuario.nombre}`}
                      value={rolNuevo}
                      onChange={(e) =>
                        cambiarRol(
                          usuario.id,
                          e.target.value as RolUsuarioApi,
                        )
                      }
                    >
                      {roles.map((rol) => (
                        <option key={rol.id} value={rol.id}>
                          {rol.nombre}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span
                      className={`gestion-roles__estado gestion-roles__estado--${usuario.estado.toLowerCase()}`}
                    >
                      {usuario.estado === 'ACTIVO' ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="usuario-boton usuario-boton--texto"
                      disabled={!modificado || guardando}
                      onClick={() => void guardarUsuario(usuario)}
                      type="button"
                    >
                      Guardar
                    </button>
                    <button
                      className="usuario-boton usuario-boton--texto"
                      disabled={guardando || sesion?.id === usuario.id && usuario.estado === 'ACTIVO'}
                       onClick={(event) => cambiarEstado(usuario, event.currentTarget)}
                      type="button"
                    >
                      {usuario.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <footer className="gestion-roles__acciones">
        <button
          className="usuario-boton usuario-boton--secundario"
          disabled={!hayCambios || guardando}
          onClick={cancelarCambios}
          type="button"
        >
          Cancelar
        </button>
        <button
          className="usuario-boton usuario-boton--primario"
          disabled={!hayCambios || guardando}
          onClick={() => void guardarTodos()}
          type="button"
        >
          Guardar cambios
        </button>
      </footer>
      {usuarioPendiente && accionPendiente && (
        <ModalConfirmarEstado
          usuario={usuarioPendiente.nombre}
          accion={accionPendiente}
          cargando={guardando}
          alConfirmar={() => void confirmarEstado()}
          alCancelar={() => {
            setUsuarioPendiente(null)
            setAccionPendiente(null)
            requestAnimationFrame(() => botonOrigenRef.current?.focus())
          }}
        />
      )}
    </section>
  )
}
