# ⚽ Backend Fútbol - Proyecto 1

API REST construida con **Node.js**, **Express** y **MongoDB Atlas** para gestionar usuarios y sus equipos de fútbol favoritos. Incluye autenticación con JWT, control de roles (`user` / `admin`) y subida de imágenes de perfil a **Cloudinary**.

## 📁 Estructura del proyecto

```
backend-futbol/
├── config/
│   ├── db.js              # Conexión a MongoDB Atlas
│   └── cloudinary.js      # Configuración de Cloudinary
├── controllers/
│   ├── authController.js  # Registro y login
│   ├── userController.js  # CRUD de usuarios, roles y favoritos
│   └── teamController.js  # CRUD de equipos
├── middlewares/
│   ├── auth.js            # Middleware de autenticación (JWT) y roles
│   └── upload.js          # Middleware de subida a Cloudinary (Multer)
├── models/
│   ├── User.js
│   └── Team.js
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   └── teamRoutes.js
├── seeders/
│   └── teamSeeder.js      # Semilla con 10 equipos de fútbol
├── server.js
├── .env
└── package.json
```

## 🧩 Modelos de datos

### User
| Campo          | Tipo                        | Descripción                                  |
|----------------|------------------------------|-----------------------------------------------|
| name           | String                       | Nombre del usuario                            |
| email          | String (único)                | Email de acceso                               |
| password       | String                       | Contraseña hasheada con bcrypt                |
| role           | String (`user` / `admin`)    | Rol del usuario. Por defecto `user`           |
| image          | `{ url, publicId }`          | Imagen de perfil almacenada en Cloudinary     |
| favoriteTeams  | Array de `ObjectId` → `Team` | Equipos favoritos (sin duplicados)            |

### Team
| Campo   | Tipo   | Descripción            |
|---------|--------|-------------------------|
| name    | String (único) | Nombre del equipo |
| league  | String | Liga a la que pertenece |
| country | String | País del equipo         |
| founded | Number | Año de fundación        |
| stadium | String | Estadio                 |
| logo    | String | URL del escudo (opcional) |

## 🔑 Roles y permisos

- Todo usuario nuevo se crea con rol `"user"`.
- El **primer admin** se crea manualmente cambiando el campo `role` a `"admin"` directamente en MongoDB Atlas.
- Solo un **admin** puede cambiar el rol de otro usuario (`PATCH /api/users/:id/role`).
- Un usuario `"user"` **no puede** cambiar su propio rol ni el de nadie más.
- Un usuario puede eliminar **su propia cuenta**; un admin puede eliminar **cualquier cuenta**; un usuario `"user"` no puede borrar cuentas ajenas.
- Al eliminar una cuenta, su imagen se borra también de Cloudinary automáticamente.

## 🚀 Puesta en marcha

1. Clonar el repositorio e instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar el archivo `.env` (ya incluido en el repo para la corrección) con tus credenciales reales de MongoDB Atlas y Cloudinary.
3. Levantar el servidor:
   ```bash
   npm run dev
   ```
4. (Opcional) Cargar la semilla de equipos:
   ```bash
   npm run seed
   ```
5. Crear el primer admin: regístrate normalmente y luego, en MongoDB Atlas, edita ese documento cambiando `role` a `"admin"`.

## 📡 Endpoints

### Auth
| Método | Ruta                | Descripción                                  | Body (form-data)                  |
|--------|----------------------|-----------------------------------------------|-------------------------------------|
| POST   | `/api/auth/register` | Registra un usuario (rol `user` por defecto) | `name, email, password, image`     |
| POST   | `/api/auth/login`    | Login, devuelve JWT                          | `email, password`                  |

### Usuarios (requieren token `Authorization: Bearer <token>`)
| Método | Ruta                                       | Descripción                                | Permisos             |
|--------|---------------------------------------------|----------------------------------------------|------------------------|
| GET    | `/api/users`                                | Lista todos los usuarios                     | Admin                |
| GET    | `/api/users/:id`                            | Obtiene un usuario                           | Autenticado           |
| PUT    | `/api/users/:id`                            | Edita nombre, email o imagen                 | Propio usuario o admin |
| PATCH  | `/api/users/:id/role`                       | Cambia el rol de un usuario                  | Solo admin            |
| DELETE | `/api/users/:id`                            | Elimina una cuenta (y su imagen en Cloudinary) | Propio usuario o admin |
| POST   | `/api/users/:id/favorite-teams`             | Añade un equipo a favoritos (`{ teamId }`)   | Propio usuario         |
| DELETE | `/api/users/:id/favorite-teams/:teamId`     | Quita un equipo de favoritos                 | Propio usuario         |

### Equipos
| Método | Ruta               | Descripción            | Permisos |
|--------|---------------------|--------------------------|----------|
| GET    | `/api/teams`         | Lista todos los equipos | Público  |
| GET    | `/api/teams/:id`     | Obtiene un equipo       | Público  |
| POST   | `/api/teams`          | Crea un equipo          | Admin    |
| PUT    | `/api/teams/:id`     | Edita un equipo         | Admin    |
| DELETE | `/api/teams/:id`     | Elimina un equipo       | Admin    |

## 🛡️ Autenticación

Todas las rutas protegidas requieren el header:
```
Authorization: Bearer <token_jwt>
```
El token se obtiene al hacer login o registro.

## 🖼️ Subida de imágenes

El campo `image` se envía como `form-data` (clave `image`, tipo `File`) en el registro o al editar el perfil. El middleware `upload.js` (Multer + `multer-storage-cloudinary`) sube el fichero a Cloudinary y guarda la `url` y el `publicId` en el usuario. Al eliminar la cuenta o reemplazar la imagen, se llama a `cloudinary.uploader.destroy(publicId)` para no dejar archivos huérfanos.

## 🌱 Seeder

`seeders/teamSeeder.js` limpia la colección `teams` y carga 10 equipos de ejemplo de distintas ligas. Se ejecuta con:
```bash
npm run seed
```

## ⚠️ Nota sobre el `.env`

Por tratarse de un proyecto escolar, el archivo `.env` se incluye en el repositorio para facilitar la corrección. En un proyecto real este archivo **nunca** debería subirse a un repositorio público.
