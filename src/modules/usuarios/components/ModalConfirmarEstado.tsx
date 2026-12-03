import { useEffect, useRef } from 'react'

type Propiedades = {
  usuario: string
  accion: 'activar' | 'desactivar'
  cargando: boolean
  alConfirmar: () => void
  alCancelar: () => void
}

export default function ModalConfirmarEstado({ usuario, accion, cargando, alConfirmar, alCancelar }: Propiedades) {
  const cancelarRef = useRef<HTMLButtonElement>(null)
  const dialogoRef = useRef<HTMLDivElement>(null)
  const destructiva = accion === 'desactivar'

  useEffect(() => {
    cancelarRef.current?.focus()
    function manejarTecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape' && !cargando) alCancelar()
      if (evento.key !== 'Tab' || !dialogoRef.current) return
      const elementos = Array.from(dialogoRef.current.querySelectorAll<HTMLElement>('button:not([disabled])'))
      if (!elementos.length) return
      const primero = elementos[0]
      const ultimo = elementos[elementos.length - 1]
      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault(); ultimo.focus()
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault(); primero.focus()
      }
    }
    document.addEventListener('keydown', manejarTecla)
    return () => document.removeEventListener('keydown', manejarTecla)
  }, [alCancelar, cargando])

  return (
    <div className="modal-estado__fondo">
      <div className="modal-estado" ref={dialogoRef} role="dialog" aria-modal="true" aria-labelledby="modal-estado-titulo" aria-describedby="modal-estado-descripcion">
        <h2 id="modal-estado-titulo">¿{accion === 'activar' ? 'Activar' : 'Desactivar'} cuenta?</h2>
        <p id="modal-estado-descripcion">
          {destructiva
            ? <>La cuenta de <strong>{usuario}</strong> no podrá iniciar sesión, su sesión activa se cerrará de inmediato y su historial se conservará.</>
            : <>La cuenta de <strong>{usuario}</strong> podrá iniciar sesión de nuevo con sus roles y permisos previos.</>}
        </p>
        <div className="modal-estado__acciones">
          <button ref={cancelarRef} type="button" disabled={cargando} onClick={alCancelar}>Cancelar</button>
          <button type="button" disabled={cargando} onClick={alConfirmar}>{cargando ? 'Guardando…' : destructiva ? 'Desactivar' : 'Activar'}</button>
        </div>
      </div>
    </div>
  )
}