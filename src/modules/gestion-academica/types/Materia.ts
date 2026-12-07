export type GradoMateria = {
  id: number
  nombre: string
}

export type Materia = {
  id: number
  escuelaId: number
  gradoId: number
  grado: string
  numeroPeriodos: number
  clave: string
  nombre: string
  createdAt: string | null
}

export type DatosMateria = {
  nombre: string
  clave: string
  gradoId: number
  numeroPeriodos: number
}

export type OpcionesMateria = {
  grados: GradoMateria[]
}
