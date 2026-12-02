import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  actualizarRolUsuario,
  iniciarSesionUsuario,
  listarUsuarios,
  obtenerCatalogoRoles,
  obtenerSesionUsuario,
  restaurarSesionUsuario,
  type EstadoUsuarioApi,
  type RolCatalogo,
  type RolUsuarioApi,
  type SesionUsuario,
  type UsuarioResumen,
} from '../services/usuariosServicio'
import '../styles/usuariosRegistro.css'
import '../styles/gestionRoles.css'

const ETIQUETA_ROL: Record<RolUsuarioApi, string> = {
  ADMINISTRADOR: 'Administrador',
  DOCENTE: 'Docente',
  TUTOR: 'Padre / Tutor',
}

type EstadoFiltro = '' | EstadoUsuarioApi
type RolFiltro = '' | RolUsuarioApi

export default function GestionRoles() {
  const [sesion, setSesion] = useState<SesionUsuario | null>(obtenerSesionUsuario())
  const [restaurando, setRestaurando] = useState(() => obtenerSesionUsuario() === null)
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errorLogin, setErrorLogin] = useState('')
  const [iniciandoSesion, setIniciandoSesion] = useState(false)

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

  useEffect(() => {
    let vigente = true
    restaurarSesionUsuario()
      .then((usuario) => {
        if (vigente && usuario) setSesion(usuario)
      })
      .finally(() => {
        if (vigente) setRestaurando(false)
      })
    return () => {
      vigente = false
    }
  }, [])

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
      setError(e instanceof Error ? e.message : 'No fue posible cargar los usuarios.')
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
    () => usuarios.some((usuario) => rolesEditados[usuario.id] && rolesEditados[usuario.id] !== usuario.rol),
    [usuarios, rolesEditados],
  )

  async function iniciarSesion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErrorLogin('')
    setIniciandoSesion(true)
    try {
      const usuario = await iniciarSesionUsuario(correo, contrasena)
      setSesion(usuario)
      setContrasena('')
    } catch (e: unknown) {
      setErrorLogin(e instanceof Error ? e.message : 'No fue posible iniciar sesión.')
    } finally {
      setIniciandoSesion(false)
    }
  }

  function cambiarRol(usuarioId: number, rol: RolUsuarioApi) {
    setRolesEditados((actual) => ({ ...actual, [usuarioId]: rol }))
    setMensaje('')
    setError('')
  }

  function cancelarCambios() {
    setRolesEditados(Object.fromEntries(usuarios.map((usuario) => [usuario.id, usuario.rol])))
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
        actuales.map((item) => (item.id === usuario.id ? actualizado : item)),
      )
      setRolesEditados((actuales) => ({ ...actuales, [usuario.id]: actualizado.rol }))
      setMensaje('Los roles fueron actualizados correctamente.')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'No fue posible actualizar el rol.')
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
      const actualizados = await Promise.all(
        pendientes.map((usuario) =>
          actualizarRolUsuario(
            usuario.id,
            rolesEditados[usuario.id] ?? usuario.rol,
          ),
        ),
      )
      const mapa = new Map(actualizados.map((usuario) => [usuario.id, usuario]))
      setUsuarios((actuales) => actuales.map((usuario) => mapa.get(usuario.id) ?? usuario))
      setRolesEditados((actuales) => {
        const siguiente = { ...actuales }
        for (const usuario of actualizados) siguiente[usuario.id] = usuario.rol
        return siguiente
      })
      setMensaje('Los roles fueron actualizados correctamente.')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'No fue posible actualizar los roles.')
    } finally {
      setGuardando(false)
    }
  }

  if (restaurando) {
    return <section className="pagina-usuarios"><p>Restaurando sesión…</p></section>
  }

  if (!sesion) {
    return (
      <section aria-labelledby="gestion-roles-titulo" className="pagina-usuarios">
        <header className="pagina-usuarios__encabezado">
          <div>
            <p className="pagina-usuarios__ceja">Usuarios / Roles</p>
            <h1 id="gestion-roles-titulo">Asignación y gestión de roles</h1>
            <p>Inicia sesión como administrador escolar para gestionar los roles.</p>
          </div>
        </header>
        <form className="usuario-panel usuario-login" onSubmit={iniciarSesion}>
          <div className="usuario-login__rejilla">
            <label className="usuario-campo">
              <span>Correo institucional</span>
              <input required type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} />
            </label>
            <label className="usuario-campo">
              <span>Contraseña</span>
              <input required type="password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
            </label>
          </div>
          {errorLogin && <p className="usuario-mensaje usuario-mensaje--error" role="alert">{errorLogin}</p>}
          <footer className="usuario-formulario__acciones">
            <button className="usuario-boton usuario-boton--primario" disabled={iniciandoSesion} type="submit">
              {iniciandoSesion ? 'Validando…' : 'Iniciar sesión'}
            </button>
          </footer>
        </form>
      </section>
    )
  }

  if (sesion.rol !== 'ADMINISTRADOR') {
    return (
      <section className="pagina-usuarios">
        <div className="usuario-mensaje usuario-mensaje--error" role="alert">
          Acceso denegado. Solo un administrador escolar puede gestionar roles.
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
          <p>Consulta el rol actual de cada usuario y modifica sus privilegios dentro de la escuela.</p>
        </div>
        <button className="usuario-boton usuario-boton--primario" disabled={!hayCambios || guardando} onClick={() => void guardarTodos()} type="button">
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </header>

      <div className="roles-resumen">
        {roles.map((rol) => (
          <article className="roles-resumen__tarjeta" key={rol.id}>
            <span aria-hidden="true">{rol.nombre[0]}</span>
            <div><h2>{rol.nombre}</h2><p>{rol.descripcion}</p></div>
          </article>
        ))}
      </div>

      <form className="gestion-roles__filtros" onSubmit={(e) => { e.preventDefault(); void cargarDatos() }}>
        <label><span>Buscar usuario</span><input placeholder="Nombre o correo" value={buscar} onChange={(e) => setBuscar(e.target.value)} /></label>
        <label><span>Rol</span><select value={rolFiltro} onChange={(e) => setRolFiltro(e.target.value as RolFiltro)}><option value="">Todos</option><option value="ADMINISTRADOR">Administrador</option><option value="DOCENTE">Docente</option><option value="TUTOR">Padre / Tutor</option></select></label>
        <label><span>Estado</span><select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value as EstadoFiltro)}><option value="">Todos</option><option value="ACTIVO">Activo</option><option value="INACTIVO">Inactivo</option></select></label>
        <button className="usuario-boton usuario-boton--secundario" disabled={cargando} type="submit">{cargando ? 'Buscando…' : 'Buscar'}</button>
      </form>

      {error && <p className="usuario-mensaje usuario-mensaje--error" role="alert">{error}</p>}
      {mensaje && <p className="usuario-mensaje usuario-mensaje--exito" role="status">{mensaje}</p>}

      <div className="gestion-roles__tabla-contenedor">
        <table className="gestion-roles__tabla">
          <thead><tr><th>Usuario</th><th>Correo</th><th>Rol actual</th><th>Rol nuevo</th><th>Estado</th><th>Acción</th></tr></thead>
          <tbody>
            {!cargando && usuarios.length === 0 && <tr><td colSpan={6} className="gestion-roles__vacio">No se encontraron usuarios con los filtros seleccionados.</td></tr>}
            {usuarios.map((usuario) => {
              const rolNuevo = rolesEditados[usuario.id] ?? usuario.rol
              const modificado = rolNuevo !== usuario.rol
              return (
                <tr key={usuario.id}>
                  <td><strong>{usuario.nombre}</strong></td>
                  <td>{usuario.email}</td>
                  <td><span className={`gestion-roles__badge gestion-roles__badge--${usuario.rol.toLowerCase()}`}>{ETIQUETA_ROL[usuario.rol]}</span></td>
                  <td><select aria-label={`Rol nuevo de ${usuario.nombre}`} value={rolNuevo} onChange={(e) => cambiarRol(usuario.id, e.target.value as RolUsuarioApi)}>{roles.map((rol) => <option key={rol.id} value={rol.id}>{rol.nombre}</option>)}</select></td>
                  <td><span className="gestion-roles__estado">Activo</span></td>
                  <td><button className="usuario-boton usuario-boton--texto" disabled={!modificado || guardando} onClick={() => void guardarUsuario(usuario)} type="button">Guardar</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <footer className="gestion-roles__acciones">
        <button className="usuario-boton usuario-boton--secundario" disabled={!hayCambios || guardando} onClick={cancelarCambios} type="button">Cancelar</button>
        <button className="usuario-boton usuario-boton--primario" disabled={!hayCambios || guardando} onClick={() => void guardarTodos()} type="button">Guardar cambios</button>
      </footer>
    </section>
  )
}
