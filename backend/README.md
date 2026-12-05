# PawCats Backend

Requisitos: Java 17, Maven y MySQL 8.

En una instancia MySQL, crea el esquema pets_duoc con utf8mb4 y un usuario con permisos sobre ese esquema. En PowerShell, desde backend, configura estas variables antes del arranque:

- DB_URL. Por ejemplo jdbc:mysql://127.0.0.1:3306/pets_duoc?sslMode=REQUIRED para una instancia con TLS.
- DB_USER y DB_PASSWORD. Usuario y contraseña de MySQL.
- JWT_SECRET. Clave secreta aleatoria de al menos 32 bytes codificada en Base64.
- PETS_DEMO=true. Para una base de evaluación con las dos cuentas de práctica.
- PETS_DEMO_ADMIN_PASSWORD y PETS_DEMO_ADOPTER_PASSWORD. Contraseñas elegidas para admin@duoc.cl y adoptante@petsduoc.test. Define ambas antes del primer arranque en esa base.
- APP_ORIGIN. Usa http://localhost:5174 para el frontend en su configuración habitual.

```powershell
mvn package
java -jar target/pets-duoc-api-1.5.2.jar
```

Flyway crea las tablas del catálogo, usuarios, sesiones y solicitudes. Swagger está en http://127.0.0.1:3002/swagger-ui/index.html. El OpenAPI dinámico está en http://127.0.0.1:3002/v3/api-docs.

Con PETS_DEMO desactivado puedes provisionar el administrador equipo@petsduoc.test mediante PETS_ADMIN_PASSWORD. No incluyas credenciales ni la base local en el repositorio.

Para ejecutar la prueba existente, compila el backend y luego corre node --test tests/integracion.mjs desde el directorio que contiene backend y tests. La prueba inicia una API aislada con H2 y genera sus propias claves.
