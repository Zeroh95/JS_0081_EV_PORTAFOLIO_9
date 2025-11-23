# BookStore - Tienda de Libros Online

Una aplicación full-stack desarrollada con **JavaScript, Express, PostgreSQL y Bootstrap** que permite a los usuarios registrarse, iniciar sesión y comprar libros con control de inventario en tiempo real.

## Características

**Autenticación con JWT** - Registro e inicio de sesión seguro  
**Control de Inventario** - Los libros se descuentan automáticamente  
**Compra de Libros** - Solo usuarios autenticados pueden comprar  
**Historial de Compras** - Visualiza todas tus transacciones  
**Base de Datos PostgreSQL** - Almacenamiento seguro de datos  
**Interfaz Responsiva** - Diseño moderno con Bootstrap  
**API RESTful** - Endpoints bien estructurados

## Requisitos Previos

- **Node.js** (v14 o superior)
- **PostgreSQL** (v12 o superior)
- **npm** o **yarn**
- **Git** (opcional)

## Instalación

### 1. Clonar o descargar el proyecto

```bash
git clone <tu-repositorio>
cd bookstore-app
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar la base de datos PostgreSQL

Abre tu cliente PostgreSQL (pgAdmin, DBeaver o terminal) y ejecuta:

```sql
-- Ejecuta todo el contenido del archivo schema.sql
```

### 4. Configurar variables de entorno

Copia el archivo `.env.example` a `.env` y actualiza los valores:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de PostgreSQL:

```
PORT=3000
DB_USER=postgres
DB_PASSWORD=tu_contraseña
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bookstore_db
JWT_SECRET=tu_clave_secreta_cambiar_en_produccion
```

### 5. Iniciar la aplicación

**Modo desarrollo:**
```bash
npm run dev
```

**Modo producción:**
```bash
npm start
```

La aplicación estará disponible en: **http://localhost:3000**

## Estructura del Proyecto

```
bookstore-app/
├── server.js                # Servidor Express principal
├── package.json             # Dependencias del proyecto
├── .env.example             # Ejemplo de variables de entorno
├── schema.sql               # Script de base de datos
└── public/                  # Archivos frontend
    ├── index.html           # Página de inicio
    ├── registro.html        # Formulario de registro
    ├── login.html           # Formulario de login
    ├── tienda.html          # Catálogo de libros
    └── mis-compras.html     # Historial de compras
```

## Rutas de la API

### Autenticación

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/registro` | Registrar nuevo usuario |
| POST | `/api/login` | Iniciar sesión |

### Libros

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/libros` | Obtener todos los libros |
| GET | `/api/libros/:id` | Obtener libro específico |
| POST | `/api/libros/:id/comprar` | Comprar libro (requiere autenticación) |

### Compras

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/mis-compras` | Obtener historial de compras (requiere autenticación) |

## Uso de la Aplicación

### 1. Crear una cuenta

- Ve a `http://localhost:3000/registro`
- Ingresa un nombre de usuario y contraseña
- Haz clic en "Registrarse"

### 2. Iniciar sesión

- Ve a `http://localhost:3000/login`
- Usa tus credenciales
- Serás redirigido a la tienda

### 3. Comprar libros

- En la tienda, verás todos los libros disponibles
- Haz clic en "Comprar"
- Selecciona la cantidad
- Confirma la compra

### 4. Ver compras

- Ve a "Mis Compras"
- Visualiza todo tu historial de transacciones

## Seguridad

- Las contraseñas se hashean con **bcrypt**
- Autenticación con **JWT** (JSON Web Tokens)
- Los tokens expiran en 24 horas
- Validación de datos en servidor

## Base de Datos

### Tablas principales

**Tabla: usuarios**
- `id` (PK)
- `username` (UNIQUE)
- `password` (hasheada)
- `fecha_registro`

**Tabla: libros**
- `id` (PK)
- `nombre`
- `cantidad_disponible`
- `precio`
- `autor`
- `descripcion`
- `fecha_creacion`

**Tabla: compras**
- `id` (PK)
- `usuario_id` (FK)
- `libro_id` (FK)
- `cantidad`
- `precio_unitario`
- `total`
- `fecha_compra`


## Troubleshooting

**Error: ECONNREFUSED (PostgreSQL no conecta)**
- Verifica que PostgreSQL esté corriendo
- Comprueba credenciales en `.env`
- Revisa que la BD existe: `psql -U postgres -l`

**Error: Token inválido**
- Limpia el localStorage del navegador
- Vuelve a iniciar sesión

**Error: Puerto 3000 en uso**
- Cambia `PORT` en `.env`
- O mata el proceso: `lsof -i :3000` y `kill -9 <PID>`

## Notas Importantes

- Este proyecto es para fines educativos
- No uses credenciales reales en `.env` - guarda valores seguros
- Cambia `JWT_SECRET` en producción
- No commits `.env` a repositorio

## Soporte

Si encuentras problemas:

1. Verifica los logs en consola
2. Comprueba conexión a PostgreSQL
3. Revisa que todos los archivos estén en su lugar
4. Asegúrate de haber ejecutado `schema.sql`

## Licencia

Este proyecto es parte de un bootcamp educativo.

---
