CREATE TABLE solicitudes_contacto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    telefono VARCHAR(25) NOT NULL,
    correo VARCHAR(254) NOT NULL,
    vivienda VARCHAR(20) NOT NULL CHECK (vivienda IN ('casa', 'departamento', 'otro')),
    creada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
