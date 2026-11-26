# Pets Duoc y PawCats

Proyecto de Desarrollo Fullstack II. PawCats muestra un catálogo de adopciones y recibe solicitudes de contacto. La Prueba 3 integra React con una API REST en Spring Boot y una base MySQL administrada por Flyway.

[Manual de usuario con capturas](docs/manual.html)

## Ejecutar en Windows

Requisitos de desarrollo: Java 17, Maven, Node.js 22.12 o posterior y MySQL 8.

Para ejecutar con la instancia local preparada en este equipo, abre PowerShell en `backend` y ejecuta `.\iniciar-con-mysql.cmd`. MySQL debe estar corriendo en el puerto 3316. El archivo lee las credenciales y la clave JWT desde `backend/.mysql-local`, que está excluida de Git.

En otro equipo, crea un esquema MySQL `pets_duoc` con codificación `utf8mb4` y un usuario con permisos sobre ese esquema. Configura `DB_URL`, `DB_USER`, `DB_PASSWORD` y `JWT_SECRET` en PowerShell. El secreto debe ser una clave aleatoria de al menos 32 bytes codificada en Base64. Ejecuta `mvn package` en `backend` y luego inicia el JAR con `java -jar target/pets-duoc-api-1.5.2.jar`. Flyway crea las tablas y los cuatro perfiles iniciales. Para una sesión de evaluación, configura `PETS_DEMO=true` y define las claves de `admin@duoc.cl` y `adoptante@petsduoc.test` con `PETS_DEMO_ADMIN_PASSWORD` y `PETS_DEMO_ADOPTER_PASSWORD` antes del primer arranque. Fuera del modo demo se puede provisionar la cuenta administrativa `equipo@petsduoc.test` con `PETS_ADMIN_PASSWORD`.

En otra consola, desde la raíz del proyecto:

```powershell
cd frontend
npm ci
npm run dev -- --port 5174 --strictPort
```

- Aplicación en [localhost:5174](http://localhost:5174/adopciones)
- Swagger en [127.0.0.1:3002](http://127.0.0.1:3002/swagger-ui/index.html)
- OpenAPI en [127.0.0.1:3002/v3/api-docs](http://127.0.0.1:3002/v3/api-docs)

Vite reenvía las peticiones `/api` a Spring Boot. Usa `http://localhost:5174` al iniciar sesión en React. Si cambias esa dirección, ajusta `APP_ORIGIN` en el backend.

## API REST

| Operación | Ruta | Acceso |
| --- | --- | --- |
| Listar el catálogo | `GET /api/gatos` | Público |
| Crear ficha | `POST /api/gatos` | Administrador |
| Actualizar ficha | `PUT /api/gatos/{id}` | Administrador |
| Eliminar ficha | `DELETE /api/gatos/{id}` | Administrador |
| Guardar solicitud | `POST /api/solicitudes` | Público |
| Iniciar sesión | `POST /api/auth/login` | Público |
| Consultar y cerrar sesión | `GET /api/auth/me`, `POST /api/auth/logout` | Sesión actual |

Para probar el CRUD desde Swagger, inicia sesión en la misma página con el correo de administrador y la contraseña que configuraste. Las operaciones de escritura del catálogo devuelven `401` sin sesión y `403` con una cuenta de adoptante. Crear una ficha devuelve `201`, actualizarla devuelve `200` y eliminarla devuelve `204`. El identificador de una ficha se asigna en la base.

El JWT se guarda en una cookie `HttpOnly` y `SameSite=Lax` con vigencia de ocho horas. React llama a `GET /api/auth/me` para recuperar la identidad al recargar. Cerrar sesión elimina la cookie y revoca su sesión en la base. La API guarda las contraseñas con BCrypt.

## Pruebas de integración

Primero ejecuta `mvn package` en `backend`. Luego, desde la raíz:

```powershell
node --test tests/integracion.mjs
```

La prueba inicia una API en un puerto libre con H2 en memoria. Comprueba CRUD, roles, validación del JWT, rechazo de otro origen, cierre de sesión y solicitudes de contacto. Los datos de la prueba desaparecen al terminar. Para verificar persistencia con MySQL, registra una ficha en Swagger, reinicia Spring Boot y vuelve a abrir la ficha desde el catálogo.
