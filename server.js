require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Conexión a PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});

const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta_muy_segura';

// Middleware para verificar JWT
const verificarToken = (req, res, next) => {
  const token = req.headers['authorization'];
  
  if (!token) {
    return res.status(401).json({ mensaje: 'Token no proporcionado' });
  }

  const tokenSinBearer = token.startsWith('Bearer ') ? token.slice(7) : token;

  jwt.verify(tokenSinBearer, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ mensaje: 'Token inválido' });
    }
    req.usuarioId = decoded.id;
    req.username = decoded.username;
    next();
  });
};

// ========== RUTAS DE USUARIOS ==========

// Registro de usuario
app.post('/api/registro', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username y password son requeridos' });
  }

  try {
    const usuarioExistente = await pool.query('SELECT * FROM usuarios WHERE username = $1', [username]);
    
    if (usuarioExistente.rows.length > 0) {
      return res.status(400).json({ error: 'El usuario ya existe' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO usuarios (username, password) VALUES ($1, $2) RETURNING id, username',
      [username, passwordHash]
    );

    res.json({ mensaje: 'Usuario registrado correctamente', usuario: result.rows[0] });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Login de usuario
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username y password son requeridos' });
  }

  try {
    const result = await pool.query('SELECT * FROM usuarios WHERE username = $1', [username]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const usuario = result.rows[0];
    const passwordValida = await bcrypt.compare(password, usuario.password);

    if (!passwordValida) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const token = jwt.sign({ id: usuario.id, username: usuario.username }, JWT_SECRET, { expiresIn: '24h' });

    res.json({ mensaje: 'Inicio de sesión exitoso', token, usuario: { id: usuario.id, username: usuario.username } });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// ========== RUTAS DE LIBROS ==========

// Obtener todos los libros
app.get('/api/libros', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM libros ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Obtener un libro específico
app.get('/api/libros/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query('SELECT * FROM libros WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Comprar libro (requiere autenticación)
app.post('/api/libros/:id/comprar', verificarToken, async (req, res) => {
  const { id } = req.params;
  const { cantidad } = req.body;
  const usuarioId = req.usuarioId;

  if (!cantidad || cantidad <= 0) {
    return res.status(400).json({ error: 'Cantidad debe ser mayor a 0' });
  }

  try {
    // Verificar disponibilidad del libro
    const libro = await pool.query('SELECT * FROM libros WHERE id = $1', [id]);

    if (libro.rows.length === 0) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }

    const libroData = libro.rows[0];

    if (libroData.cantidad_disponible < cantidad) {
      return res.status(400).json({ 
        error: `No hay suficiente cantidad disponible. Disponibles: ${libroData.cantidad_disponible}` 
      });
    }

    // Actualizar inventario
    const nuevaCantidad = libroData.cantidad_disponible - cantidad;
    await pool.query(
      'UPDATE libros SET cantidad_disponible = $1 WHERE id = $2',
      [nuevaCantidad, id]
    );

    // Registrar compra
    const compra = await pool.query(
      'INSERT INTO compras (usuario_id, libro_id, cantidad, precio_unitario, total) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [usuarioId, id, cantidad, libroData.precio, libroData.precio * cantidad]
    );

    res.json({ 
      mensaje: 'Compra realizada exitosamente',
      compra: compra.rows[0]
    });
  } catch (error) {
    console.error('Error en compra:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Obtener historial de compras del usuario
app.get('/api/mis-compras', verificarToken, async (req, res) => {
  const usuarioId = req.usuarioId;

  try {
    const result = await pool.query(
      `SELECT c.*, l.nombre as libro_nombre 
       FROM compras c 
       JOIN libros l ON c.libro_id = l.id 
       WHERE c.usuario_id = $1 
       ORDER BY c.fecha_compra DESC`,
      [usuarioId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Rutas para las vistas
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/registro', (req, res) => res.sendFile(path.join(__dirname, 'public', 'registro.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/tienda', (req, res) => res.sendFile(path.join(__dirname, 'public', 'tienda.html')));
app.get('/mis-compras', (req, res) => res.sendFile(path.join(__dirname, 'public', 'mis-compras.html')));

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});