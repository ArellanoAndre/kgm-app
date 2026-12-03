export interface AlumnoCalificacion {
  id: number
  nombre: string
  calificacion: string
  observaciones: string
}

export const ALUMNOS_MOCK: AlumnoCalificacion[] = [
  { id: 1, nombre: 'Ana García López', calificacion: '8', observaciones: 'Participación destacada en ejercicios.' },
  { id: 2, nombre: 'Luis Mendoza Ríos', calificacion: '7', observaciones: 'Buen desempeño en problemas.' },
  { id: 3, nombre: 'Sofía Navarro Díaz', calificacion: '9', observaciones: 'Excelente comprensión de conceptos.' },
  { id: 4, nombre: 'Diego Flores Vázquez', calificacion: '6', observaciones: 'Requiere reforzamiento en operaciones.' },
  { id: 5, nombre: 'Valentina Castro Romero', calificacion: '5', observaciones: 'Avance regular.' },
  { id: 6, nombre: 'Mateo Gómez Salazar', calificacion: '4', observaciones: 'Requiere acompañamiento adicional.' },
  { id: 7, nombre: 'Lucía Torres Medina', calificacion: '8', observaciones: 'Buen ritmo de aprendizaje.' },
  { id: 8, nombre: 'Julián Ramírez Ortiz', calificacion: '9', observaciones: 'Desempeño consistente.' },
  { id: 9, nombre: 'Camila Soto Morales', calificacion: '', observaciones: 'Por capturar.' },
]