export type CalificacionKardex = {
  periodo: string
  valor: number
}

export type MateriaKardex = {
  id: number
  clave: string
  nombre: string
  calificaciones: CalificacionKardex[]
  promedio: number
}

export type CicloKardex = {
  id: number
  nombre: string
  fechaInicio: string
  fechaFin: string
  materias: MateriaKardex[]
  promedioGeneral: number
  estado: 'CONCLUIDO' | 'EN_CURSO'
  grado: string | null
  grupo: string | null
}

export type KardexAlumno = {
  id: number
  nombre: string
  matricula: string
  grupo: string | null
}

export type Kardex = {
  alumno: KardexAlumno
  ciclos: CicloKardex[]
  resumen: {
    totalCiclos: number
    ciclosConcluidos: number
    ciclosEnCurso: number
  }
}
