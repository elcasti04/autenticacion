# Autenticación con verificación de email

Proyecto minimal para manejo de usuarios que requiere verificar el email antes de loguearse.

Características principales:
- Registro de usuario (`POST /users`) que envía un email con link de verificación.
- Verificación por código (`GET /users/verify/:code`) que activa el usuario.
- Login (`POST /users/login`) solo para usuarios verificados, devuelve token JWT.
- Rutas protegidas con JWT: `GET /users/me`, `GET /users`, `GET /users/:id`, `PUT /users/:id`, `DELETE /users/:id`.

Instalación

1. Copia el archivo de ejemplo de variables de entorno y edítalo:

```powershell
cp .env.example .env
# o en PowerShell:
copy .env.example .env
```

2. Instala dependencias:

```powershell
npm install
```

3. Ejecuta la aplicación:

```powershell
npm run dev
# o
npm start
```

Variables de entorno importantes
- `PORT`: puerto de la app.
- `FRONT_BASE_URL`: URL base que se incluirá en el link de verificación (ej: `http://localhost:3000/verify`).
- `JWT_SECRET`: secreto para firmar tokens.
- `DATABASE_STORAGE`: (opcional) ruta del archivo sqlite.
- Para usar SMTP real: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`. Si no se configuran, se usa Ethereal para pruebas y el README mostrará la URL de previsualización del email.

Puntos importantes
- El modelo `User` tiene el campo `isVerify` en la base de datos (columna), pero en el código JS se accede como `isVerified`.
- Las contraseñas se guardan encriptadas con `bcrypt`.
- El código de verificación se genera con `crypto.randomBytes(32).toString('hex')` y se guarda en la tabla `EmailCodes`.

Ejemplo de flujo
1. `POST /users` con body: `{ firstName, lastName, email, password }` → crea usuario y envía email.
2. Usuario hace click en `{FRONT_BASE_URL}/{code}` → `GET /users/verify/:code` marca usuario como verificado.
3. `POST /users/login` con `{ email, password }` → devuelve `{ user, token }` si está verificado.
