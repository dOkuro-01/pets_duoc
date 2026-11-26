CREATE TABLE gatos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    descripcion VARCHAR(1000) NOT NULL,
    edad VARCHAR(40) NOT NULL,
    sexo VARCHAR(10) NOT NULL CHECK (sexo IN ('Hembra', 'Macho')),
    imagen VARCHAR(255) NOT NULL
);

INSERT INTO gatos (nombre, descripcion, edad, sexo, imagen) VALUES
    ('Luna', 'Una gatita cariñosa que busca una familia.', '4 meses', 'Hembra', 'img/luna.jfif'),
    ('Simón', 'Un gatito juguetón que disfruta de la compañía.', '1 año', 'Macho', 'img/simon.jfif'),
    ('Mila', 'Una gatita tranquila que disfruta descansar al sol.', '3 años', 'Hembra', 'img/mila.jfif'),
    ('Tomás', 'Un gatito curioso al que le encanta explorar.', '1 año', 'Macho', 'img/tomas.jpeg');
