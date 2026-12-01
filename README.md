# Sistema Biblioteca
Sistema web para la gestión de una biblioteca. El proyecto permite administrar usuarios, libros y préstamos mediante una aplicación web conectada a una base de datos SQL Server.

## Tecnologías utilizadas
- HTML
- CSS
- JavaScript
- Bootstrap
- Node.js
- Express.js
- SQL Server
- JSON Web Token (JWT)
- DataTables
- Chart.js

## Funciones principales
El sistema permite:
- Iniciar sesión.
- Autenticar usuarios mediante JWT.
- Registrar, consultar, editar y eliminar usuarios.
- Registrar, consultar, editar y eliminar libros.
- Registrar préstamos.
- Registrar devoluciones.
- Consultar préstamos activos y devueltos.
- Mostrar estadísticas en el dashboard.
- Utilizar procedimientos almacenados.
- Utilizar triggers.

## Requisitos
Para ejecutar el proyecto se necesita:
- Node.js
- SQL Server
- SQL Server Management Studio (SSMS)

## Instalación
### 1. Descargar el proyecto
Clonar el repositorio o descargarlo desde GitHub.
### 2. Instalar las dependencias
Abrir una terminal dentro de la carpeta del proyecto y ejecutar: npm install
Este comando instala las dependencias necesarias para ejecutar el servidor.

### 3. Crear la base de datos
En SQL Server Management Studio, abrir el archivo: Biblio.sql
y ejecutarlo.
Este archivo contiene la estructura de la base de datos, tablas, datos, procedimientos almacenados, triggers y roles utilizados por el proyecto.

### 4. Configurar la conexión
La conexión con SQL Server se encuentra en el archivo: server.js
La configuración debe coincidir con el servidor de SQL Server instalado en el equipo donde se ejecute el proyecto.

### 5. Iniciar el servidor
Desde la carpeta del proyecto ejecutar: node server.js
El servidor se ejecutará en: http://localhost:5000

### 6. Abrir el sistema

Abrir el archivo `index.html` desde la carpeta `public` o acceder mediante el servidor configurado.

## Base de datos
La base de datos se llama: Biblio
Las tablas principales son:
- Usuarios
- Libros
- Prestamos
También se utilizan procedimientos almacenados para registrar préstamos y devoluciones.

## Préstamos
Al registrar un préstamo, el sistema:
1. Verifica que el usuario exista.
2. Verifica que haya ejemplares disponibles.
3. Registra el préstamo.
4. Reduce la cantidad disponible del libro.

Al registrar una devolución:
1. Verifica que el préstamo esté activo.
2. Registra la fecha de devolución.
3. Cambia el estado a `Devuelto`.
4. Aumenta nuevamente la cantidad disponible del libro.

## Seguridad

El sistema utiliza JSON Web Token (JWT) para autenticar a los usuarios y proteger las rutas de la API.

 ## Autor
## Autor

Mariana Sánchez  
Ingeniería en Sistemas Computacionales  
Universidad de Navojoa
