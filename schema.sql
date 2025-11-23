-- Crear base de datos
CREATE DATABASE bookstore_db;

-- Conectarse a la base de datos
\c bookstore_db

-- Tabla de usuarios
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de libros
CREATE TABLE libros (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  cantidad_disponible INTEGER NOT NULL,
  precio DECIMAL(10, 2) NOT NULL,
  autor VARCHAR(255),
  descripcion TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de compras
CREATE TABLE compras (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  libro_id INTEGER NOT NULL REFERENCES libros(id) ON DELETE CASCADE,
  cantidad INTEGER NOT NULL,
  precio_unitario DECIMAL(10, 2) NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar libros de ejemplo
INSERT INTO libros (nombre, cantidad_disponible, precio, autor, descripcion) VALUES
('Cien años de soledad', 15, 24.99, 'Gabriel García Márquez', 'Una novela que narra la historia de la familia Buendía a través de varias generaciones.'),
('Don Quijote', 12, 18.50, 'Miguel de Cervantes', 'Las aventuras del ingenioso hidalgo Don Quijote de la Mancha.'),
('1984', 20, 22.99, 'George Orwell', 'Una novela distópica que explora un mundo totalitario.'),
('El Principito', 25, 12.99, 'Antoine de Saint-Exupéry', 'Un cuento poético sobre un pequeño príncipe que viaja por el universo.'),
('Orgullo y Prejuicio', 18, 16.99, 'Jane Austen', 'Una novela de romance y sociedad en la Inglaterra del siglo XIX.'),
('El Hobbit', 14, 19.99, 'J.R.R. Tolkien', 'La aventura del hobbit Bilbo Bolsón en la Tierra Media.'),
('Fahrenheit 451', 10, 17.99, 'Ray Bradbury', 'Una novela de ciencia ficción sobre un futuro donde se queman los libros.'),
('El Conde de Montecristo', 11, 21.99, 'Alexandre Dumas', 'Una historia de venganza, justicia y redención.');

-- Crear índices para optimizar búsquedas
CREATE INDEX idx_usuarios_username ON usuarios(username);
CREATE INDEX idx_compras_usuario_id ON compras(usuario_id);
CREATE INDEX idx_compras_libro_id ON compras(libro_id);