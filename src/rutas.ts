import type {
  ModuloId,
  OpcionGestionAcademicaId,
  OpcionUsuariosId,
} from './components/layout/modulosBarraLateral'

export const RUTAS_APP = {
  inicio: '/',
  alumnos: {
    consulta: '/alumnos',
    registrar: '/alumnos/registrar',
    registrarTutor: (alumnoId: number) => `/alumnos/${alumnoId}/tutores/nuevo`,
    expediente: (alumnoId: number) =>
      `/alumnos/${alumnoId}/expediente-digital`,
    kardex: (alumnoId: number) => `/alumnos/${alumnoId}/kardex`,
  },
  gestionAcademica: {
    ciclosEscolares: '/gestion-academica/ciclos-escolares',
    gradosGrupos: '/gestion-academica/grados-grupos',
    materias: '/gestion-academica/materias',
    asignarAlumnoGrupo: '/gestion-academica/asignar-alumno-grupo',
    asignarDocenteGrupoMateria:
      '/gestion-academica/asignaciones-academicas',
  },
  docentes: '/docentes',
  calificaciones: {
    registrar: '/calificaciones/registrar',
    consultaActualizacion: '/calificaciones/consulta-actualizacion',
  },
  reportes: {
    inicio: '/reportes',
    calificaciones: '/reportes/calificaciones',
  },
  usuarios: {
    controlAcceso: '/usuarios/control-acceso',
    crear: '/usuarios/crear',
    roles: '/usuarios/roles',
  },
} as const

export function rutaModulo(modulo: ModuloId): string {
  switch (modulo) {
    case 'alumnos':
      return RUTAS_APP.alumnos.consulta
    case 'gestion-academica':
      return RUTAS_APP.gestionAcademica.gradosGrupos
    case 'docentes':
      return RUTAS_APP.docentes
    case 'calificaciones':
      return RUTAS_APP.calificaciones.consultaActualizacion
    case 'reportes':
      return RUTAS_APP.reportes.inicio
    case 'usuarios':
      return RUTAS_APP.usuarios.controlAcceso
  }
}

export function rutaOpcionGestionAcademica(
  opcion: OpcionGestionAcademicaId,
): string {
  switch (opcion) {
    case 'ciclos-escolares':
      return RUTAS_APP.gestionAcademica.ciclosEscolares
    case 'grados-grupos':
      return RUTAS_APP.gestionAcademica.gradosGrupos
    case 'materias':
      return RUTAS_APP.gestionAcademica.materias
    case 'asignar-alumno-grupo':
      return RUTAS_APP.gestionAcademica.asignarAlumnoGrupo
    case 'asignar-docente-grupo-materia':
      return RUTAS_APP.gestionAcademica.asignarDocenteGrupoMateria
  }
}

export function rutaOpcionUsuarios(opcion: OpcionUsuariosId): string {
  switch (opcion) {
    case 'control-acceso':
      return RUTAS_APP.usuarios.controlAcceso
    case 'crear-usuario':
      return RUTAS_APP.usuarios.crear
    case 'gestion-roles':
      return RUTAS_APP.usuarios.roles
  }
}

export function estadoRuta(pathname: string): {
  modulo: ModuloId
  opcionGestionAcademica: OpcionGestionAcademicaId | null
  opcionUsuarios: OpcionUsuariosId | null
} {
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path.startsWith('/alumnos')) {
    return {
      modulo: 'alumnos',
      opcionGestionAcademica: null,
      opcionUsuarios: null,
    }
  }

  if (path.startsWith('/gestion-academica')) {
    const opcionGestionAcademica: OpcionGestionAcademicaId =
      path === RUTAS_APP.gestionAcademica.ciclosEscolares
        ? 'ciclos-escolares'
        : path === RUTAS_APP.gestionAcademica.materias
          ? 'materias'
          : path === RUTAS_APP.gestionAcademica.asignarAlumnoGrupo
            ? 'asignar-alumno-grupo'
            : path === RUTAS_APP.gestionAcademica.asignarDocenteGrupoMateria
              ? 'asignar-docente-grupo-materia'
              : 'grados-grupos'

    return {
      modulo: 'gestion-academica',
      opcionGestionAcademica,
      opcionUsuarios: null,
    }
  }

  if (path.startsWith('/docentes')) {
    return {
      modulo: 'docentes',
      opcionGestionAcademica: null,
      opcionUsuarios: null,
    }
  }

  if (path.startsWith('/calificaciones')) {
    return {
      modulo: 'calificaciones',
      opcionGestionAcademica: null,
      opcionUsuarios: null,
    }
  }

  if (path.startsWith('/reportes')) {
    return {
      modulo: 'reportes',
      opcionGestionAcademica: null,
      opcionUsuarios: null,
    }
  }

  if (path.startsWith('/usuarios')) {
    const opcionUsuarios: OpcionUsuariosId =
      path === RUTAS_APP.usuarios.crear
        ? 'crear-usuario'
        : path === RUTAS_APP.usuarios.roles
          ? 'gestion-roles'
          : 'control-acceso'

    return {
      modulo: 'usuarios',
      opcionGestionAcademica: null,
      opcionUsuarios,
    }
  }

  return {
    modulo: 'gestion-academica',
    opcionGestionAcademica: null,
    opcionUsuarios: null,
  }
}
