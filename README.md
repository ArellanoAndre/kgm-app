# kgm-app

Frontend React + TypeScript + Vite.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Docker

Este proyecto se levanta junto con `kgm-api` usando el `docker-compose.yml` de ese repositorio:

```bash
cd ../kgm-api
docker compose up -d --build
```

El frontend queda disponible en http://localhost:5173 con recarga en caliente.

La pantalla de Docentes usa `VITE_API_URL` y `VITE_ESCUELA_ID`. Al correr con Docker Compose, el ID se configura con `ESCUELA_ID` en el `.env` del repositorio `kgm-api`; para desarrollo local, copia `.env.example` como `.env` y ajusta los valores.

## Rutas de la aplicación

La navegación usa `react-router-dom` con `BrowserRouter`. Las secciones principales tienen URL propia, por ejemplo:

- `/alumnos`, `/alumnos/registrar` y `/alumnos/editar`
- `/alumnos/registrar-tutor` y `/alumnos/:alumnoId/tutores/nuevo`
- `/alumnos/expediente-digital` y `/alumnos/:alumnoId/expediente-digital`
- `/docentes`
- `/gestion-academica/ciclos-escolares`, `/gestion-academica/grados-grupos`, `/gestion-academica/materias`, `/gestion-academica/asignar-alumno-grupo` y `/gestion-academica/asignaciones-academicas`
- `/reportes` y `/reportes/calificaciones`
- `/usuarios/control-acceso`, `/usuarios/crear` y `/usuarios/roles`
- `/calificaciones/consulta-actualizacion`

La raíz `/` redirige a Gestión académica → Grados y grupos. Las rutas conservan nombres de recursos usados por la API cuando corresponde, pero representan pantallas del frontend.

El módulo **Calificaciones** conecta la pantalla HU-3.2 con la API. Los filtros y periodos se cargan desde las asignaciones del usuario; el backend permite acceso a administradores y docentes, limitando a cada docente a sus propias asignaciones. Los periodos se configuran al registrar la materia (1–12), se crean cerrados por asignación y ciclo, y pueden abrirse o cerrarse desde la consulta. Las notas y observaciones se validan y guardan en la API, que conserva el historial de cambios. El API necesita tener aplicada la migración `20261201090000_hu32_periodos_y_historial`.

La restauración de sesión sigue usando la cookie segura existente y la solicitud `POST /auth/refresh`; no requiere variables de entorno nuevas. Para que una URL interna funcione también al abrirla directamente o recargarla en producción, el servidor web debe devolver `index.html` para rutas que no correspondan a archivos estáticos (fallback SPA). En Nginx, por ejemplo:

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

Vite aplica ese fallback durante desarrollo y con `npm run preview`. Si se despliega la app bajo un subdirectorio en lugar de la raíz del dominio, también se deben configurar `base` de Vite y `basename` de `BrowserRouter` de acuerdo con el proveedor de hosting.
