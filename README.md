# Toma Uno — cortometrajes de la prepa

Plataforma para que los grupos de la prepa suban sus cortometrajes y se puedan ver, con comentarios, likes y autenticación de usuarios. Este proyecto es un proyecto escolar con fines de aprender. Hay que aclarar que esto es un MVP.

---
## Tecnologias

**Back End:** NodeJS, Typescript, Express
**Front End:** HTML, CSS y JS
**DataBase:** JSON
**Security:** Bcrypt, JWT

## Decisiones tecnicas

El proyecto no usa una DB real para acelerar el proyecto, muy posiblemente el proyecto no escale y se quede en un solo uso. Si escala se utilizara una DB real.

---

El proyecto tiene una arquitectura basada en modulos como se aprecia en la imagen.
![Architecture modules](docs/architecture-modules.png)

Se tomo esta desicion por el si el proyecto escala, tal ves se opte por una DB real: unicamente cambiar un servicio (unico archivo).
---

Los modulos que tendra esta primera fase son los siguientes.
![Modules MPV](docs/modules-mvp.png).

---

Los videos y la base de datos (`database.json`) se almacenan en la carpeta indicada por `DATA_DIR` (por defecto `./data`). Unicamente se subiran max 10 videos al momento de usarlo.

---

Para la detecion de palabras inapropiadas utilizamos una funcion donde primero la normalizamos (minúsculas, sin acentos, leetspeak como `p3nd3j0`) y la comparamos, si contiene malas palabras la censuramos. Se aplica a títulos, descripciones, nombres de integrantes y comentarios (`src/utils/badwords.ts`).

Para la deteccion de contenido inapropiado en los videos, los usuarios pueden **reportar** un video. Al llegar a 3 reportes (`REPORT_THRESHOLD`) el video se oculta automaticamente hasta que un administrador lo revise y decida restaurarlo o eliminarlo.

## Funcionalidades

- Registro, login y logout (JWT de 7 días, contraseñas con bcrypt).
- Roles: **Usuario** (ve, comenta, da like, reporta), **Creador** (además sube/edita/elimina sus videos) y **Admin** (todo + moderación).
- Cortos organizados por **grupo**: semestre (1°, 3° y 5°) y especialidad (**Ejecutivo Bilingüe** o **Computación**). Catálogo con filtros y pantalla de inicio que explica el propósito del proyecto.
- Subir cortometraje con:
  - **Miniatura obligatoria** (JPG/PNG/WEBP, máx 5 MB).
  - **Número de integrantes del equipo** (campo propio, 1 a 20) y **el nombre de cada integrante**.
  - Video MP4/WEBM/MOV de máx 500 MB.
- Comentarios y respuestas a comentarios, likes a videos y comentarios.
- El creador del corto (o un admin) puede **fijar** un comentario arriba. Los comentarios del creador y de los admins llevan una **palomita azul**.
- Cualquier usuario que no sea dueño del corto puede **reportarlo**.
- Panel de admin: cambiar roles, suspender/reactivar y eliminar cuentas, revisar reportes.

## Uso

```bash
cp .env.example .env   # y llena los valores
npm install
npm run dev            # desarrollo
npm run build && npm start   # producción
```

Al iniciar se crea (o asegura) la cuenta de administrador definida en `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Los equipos se registran y el admin les asigna el rol **Creador** desde el panel.

## API

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Público |
| GET | `/api/auth/me` | Autenticado |
| GET | `/api/users`, `/api/users/:id` | Admin |
| PATCH | `/api/users/:id` (nombre; rol solo admin) | Autenticado |
| PATCH | `/api/users/:id/suspend` · DELETE `/api/users/:id` | Admin |
| GET | `/api/videos` (`?mine=1`, `?semester=3`, `?specialty=computacion`), `/api/videos/:id` | Público |
| GET | `/api/videos/groups` (semestres, especialidades y conteo por grupo) | Público |
| POST | `/api/videos` (multipart: `title`, `description`, `semester`, `specialty`, `teamSize`, `teamMembers` JSON, `video`, `thumbnail`) | Creador/Admin |
| PATCH / DELETE | `/api/videos/:id` | Dueño/Admin |
| GET / POST | `/api/videos/:id/comments` | Público / Autenticado |
| GET / POST | `/api/comments/:id/replies` | Público / Autenticado |
| PATCH / DELETE | `/api/comments/:id` | Autor (borrar: también admin o dueño del video) |
| POST | `/api/comments/:id/pin` (fija/desfija; uno por video) | Dueño del video/Admin |
| GET / POST | `/api/videos/:id/likes`, `/api/videos/:id/like` | Público / Autenticado |
| GET / POST | `/api/comments/:id/likes`, `/api/comments/:id/like` | Público / Autenticado |
| POST | `/api/videos/:id/report` | Autenticado |
| GET | `/api/reports` · POST `/api/reports/videos/:videoId/resolve` (`restore`/`delete`) | Admin |

## Despliegue (Railway)

1. Crear un servicio desde este repositorio de GitHub (Railway ejecuta `npm run build` y `npm start`).
2. Agregar un **volumen** montado en `/data`.
3. Variables: `DATA_DIR=/data`, `JWT_SECRET` (cadena aleatoria larga), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`.
4. Generar un dominio público en *Settings → Networking*.
