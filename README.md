# B2 File Explorer

Explorador web hecho con Next.js para administrar archivos en un bucket de Backblaze B2. La app permite navegar carpetas, previsualizar archivos compatibles, subir archivos, descargarlos y eliminar versiones desde una interfaz simple.

## Uso previsto

Este proyecto esta pensado para ejecutarse en local, en un entorno controlado por la persona que tiene acceso al bucket y a las credenciales de Backblaze B2.

Tal como esta, la app no incluye inicio de sesion ni control de usuarios. Si quieres publicarla en internet o usarla como aplicacion web compartida, antes debes agregar autenticacion y autorizacion. Sin una capa de login, cualquier persona con acceso a la URL podria listar, descargar, subir o borrar archivos del bucket.

## Caracteristicas

- Conexion directa a Backblaze B2 mediante rutas API de Next.js.
- Navegacion por prefijos del bucket como si fueran carpetas.
- Carga de multiples archivos en la carpeta actual.
- Descarga de archivos usando endpoints internos de la app.
- Eliminacion de archivos con confirmacion.
- Previsualizacion de imagenes, videos, audio, PDF y archivos de texto comunes.
- Cache local por carpeta para que la navegacion sea mas rapida.
- Manejo de errores visible cuando faltan credenciales o B2 responde con problemas.

## Requisitos

- Node.js compatible con Next.js 16.
- npm.
- Una cuenta de Backblaze B2.
- Un bucket creado en Backblaze B2.
- Una Application Key con permisos para listar, leer, subir y borrar archivos en el bucket que se va a usar.

## Configuracion

Crea un archivo `.env.local` en la raiz del proyecto con estas variables:

```bash
B2_KEY_ID=
B2_APP_KEY=
B2_BUCKET_NAME=
```

Valores esperados:

- `B2_KEY_ID`: Key ID de Backblaze B2.
- `B2_APP_KEY`: Application Key secreta.
- `B2_BUCKET_NAME`: nombre exacto del bucket.

Importante: no subas `.env.local` ni credenciales reales al repositorio. El proyecto ya ignora archivos `.env*`.

## Instalacion

Instala las dependencias:

```bash
npm install
```

Levanta el servidor de desarrollo:

```bash
npm run dev
```

Abre la app en:

```text
http://localhost:3000
```

## Scripts disponibles

```bash
npm run dev
```

Inicia Next.js en modo desarrollo.

```bash
npm run build
```

Compila la aplicacion para produccion.

```bash
npm run start
```

Ejecuta la version compilada.

```bash
npm run lint
```

Ejecuta ESLint sobre el proyecto.

## Estructura del proyecto

```text
src/
  app/
    api/              Rutas API para sesion, listado, subida, descarga y borrado
    page.tsx          Pantalla principal de conexion y explorador
    layout.tsx        Layout base de la aplicacion
    globals.css       Estilos globales
  features/
    explorer/         Componentes, hook y utilidades del explorador de archivos
  lib/                Cliente interno para llamar a las rutas API y tipos compartidos
  server/
    b2/               Integracion server-only con Backblaze B2
```

## Flujo general

1. La pagina principal llama a `/api/session` para validar las credenciales y obtener informacion del bucket.
2. El explorador lista archivos con `/api/files?prefix=...`.
3. Las subidas pasan por `/api/upload` y se guardan bajo el prefijo actual.
4. Las descargas pasan por `/api/download`.
5. Los borrados se hacen con `/api/delete`.

Las credenciales B2 solo se leen en el servidor. Los componentes cliente nunca llaman a Backblaze B2 directamente.

## Tipos de archivo con vista previa

La app puede abrir una vista previa para:

- Imagenes: `jpg`, `jpeg`, `png`, `gif`, `webp`, `svg`, `bmp`.
- Video: `mp4`, `webm`, `ogg`, `mov`.
- Audio: `mp3`, `wav`, `ogg`, `flac`, `m4a`.
- Texto y codigo: `txt`, `md`, `json`, `xml`, `csv`, `log`, `yaml`, `yml`, `toml`, `html`, `css`, `js`, `ts`, `jsx`, `tsx`.
- PDF: `pdf`.

## Notas de seguridad

- La version actual esta orientada a uso local.
- Antes de desplegarla en web, agrega un inicio de sesion y protege todas las rutas API.
- Usa una Application Key limitada al bucket cuando sea posible.
- Evita usar claves maestras de la cuenta para desarrollo diario.
- Revisa los permisos antes de desplegar, especialmente porque la app permite borrar archivos.
- En produccion, configura las variables de entorno en la plataforma de despliegue y no en archivos versionados.

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- lucide-react
- Axios
- Backblaze B2 API
