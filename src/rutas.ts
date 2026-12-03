import type {
  ModuloId,
  OpcionAlumnosId,
  OpcionGestionAcademicaId,
  OpcionUsuariosId,
} from './components/layout/modulosBarraLateral'

export const RUTAS_APP = {
  inicio: '/',
  alumnos: {
    consulta: '/alumnos',
    registrar: '/alumnos/registrar',
    editar: '/alumnos/editar',
    seleccionarTutor: '/alumnos/registrar-tutor',
    seleccionarExpediente: '/alumnos/expediente-digital',
    registrarTutor: (alumnoId: number) => `/alumnos/${alumnoId}/tutores/nuevo`,
    expediente: (alumnoId: number) =>
      `/alumnos/${alumnoId}/expediente-digital`,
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

export function rutaOpcionAlumnos(opcion: OpcionAlumnosId): string {
  switch (opcion) {
    case 'consultar-alumnos':
      return RUTAS_APP.alumnos.consulta
    case 'registrar-alumno':
      return RUTAS_APP.alumnos.registrar
    case 'editar-alumno':
      return RUTAS_APP.alumnos.editar
    case 'registrar-tutor':
      return RUTAS_APP.alumnos.seleccionarTutor
    case 'expediente-digital':
      return RUTAS_APP.alumnos.seleccionarExpediente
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
  opcionAlumnos: OpcionAlumnosId | null
  opcionGestionAcademica: OpcionGestionAcademicaId | null
  opcionUsuarios: OpcionUsuariosId | null
} {
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path.startsWith('/alumnos')) {
    const opcionAlumnos: OpcionAlumnosId =
      path === RUTAS_APP.alumnos.registrar
        ? 'registrar-alumno'
        : path === RUTAS_APP.alumnos.editar
          ? 'editar-alumno'
          : path === RUTAS_APP.alumnos.seleccionarTutor ||
              /^\/alumnos\/\d+\/tutores\/nuevo$/.test(path)
            ? 'registrar-tutor'
            : path === RUTAS_APP.alumnos.seleccionarExpediente ||
                /^\/alumnos\/\d+\/expediente-digital$/.test(path)
              ? 'expediente-digital'
              : 'consultar-alumnos'

    return {
      modulo: 'alumnos',
      opcionAlumnos,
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
      opcionAlumnos: null,
      opcionGestionAcademica,
      opcionUsuarios: null,
    }
  }

  if (path.startsWith('/docentes')) {
    return {
      modulo: 'docentes',
      opcionAlumnos: null,
      opcionGestionAcademica: null,
      opcionUsuarios: null,
    }
  }

  if (path.startsWith('/calificaciones')) {
    return {
      modulo: 'calificaciones',
      opcionAlumnos: null,
      opcionGestionAcademica: null,
      opcionUsuarios: null,
    }
  }

  if (path.startsWith('/reportes')) {
    return {
      modulo: 'reportes',
      opcionAlumnos: null,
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
      opcionAlumnos: null,
      opcionGestionAcademica: null,
      opcionUsuarios,
    }
  }

  return {
    modulo: 'gestion-academica',
    opcionAlumnos: null,
    opcionGestionAcademica: null,
    opcionUsuarios: null,
  }
}
