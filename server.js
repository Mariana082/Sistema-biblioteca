const express = require("express");
const sql = require("mssql");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// SQL Server
const config = {
    user: "sa",
    password: "admin",
    server: "localhost\\SQLEXPRESS",
    database: "Biblio",
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};


/// LOGIN
app.post("/login", async (req, res) => {
    const { Email, Password } = req.body;

    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .input("Email", sql.NVarChar, Email)
            .input("Password", sql.NVarChar, Password)
            .query(`
                SELECT IdUsuario, Nombre, Email, Rol
                FROM Usuarios
                WHERE Email = @Email
                AND Password = @Password
            `);

        if (result.recordset.length > 0) {
            const usuario = result.recordset[0];
            const token = jwt.sign(
                {
                    IdUsuario: usuario.IdUsuario,
                    Nombre: usuario.Nombre,
                    Rol: usuario.Rol
                },
                "mi_clave_secreta",
                {
                    expiresIn: "1h"
                }
            );
            console.log("Token generado:", token);
            res.json({
                success: true,
                message: `Bienvenido ${usuario.Nombre}`,
                usuario: usuario,
                token: token
            });
        } else {
            res.json({
                success: false,
                message: "Correo o contraseña incorrectos"
            });
        }
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// VERIFICAR TOKEN
function verificarToken(req, res, next) {
    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).json({
            error: "No hay token de autenticación"
        });
    }
    const tokenLimpio = token.split(" ")[1];
    try {
        const usuario = jwt.verify(
            tokenLimpio,
            "mi_clave_secreta"
        );

        req.usuario = usuario;

        next();

    } catch (error) {

        return res.status(401).json({
            error: "Token inválido o expirado"
        });
    }
}

// GET USUARIOS
app.get("/usuarios", verificarToken, async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .query("SELECT * FROM Usuarios");
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            error: "Error al obtener los usuarios"
        });
    }
});


// POST USUARIOS
app.post("/usuarios", verificarToken, async (req, res) => {
    try {
        const { Nombre, Email, Password, Rol } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input("Nombre", sql.NVarChar, Nombre)
            .input("Email", sql.NVarChar, Email)
            .input("Password", sql.NVarChar, Password)
            .input("Rol", sql.NVarChar, Rol)
            .query(`
                INSERT INTO Usuarios
                (Nombre, Email, Password, Rol)
                VALUES
                (@Nombre, @Email, @Password, @Rol)
            `);
        res.json({
            mensaje: "Usuario agregado correctamente"
        });
    } catch (error) {
        res.status(500).json({
            error: "Error al agregar el usuario"
        });
    }
});


// PUT USUARIOS
app.put("/usuarios/:id", verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { Nombre, Email, Password, Rol } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input("IdUsuario", sql.Int, id)
            .input("Nombre", sql.NVarChar, Nombre)
            .input("Email", sql.NVarChar, Email)
            .input("Password", sql.NVarChar, Password)
            .input("Rol", sql.NVarChar, Rol)
            .query(`
                UPDATE Usuarios
                SET
                    Nombre = @Nombre,
                    Email = @Email,
                    Password = @Password,
                    Rol = @Rol
                WHERE IdUsuario = @IdUsuario
            `);
        res.json({
            mensaje: "Usuario actualizado correctamente"
        });
    } catch (error) {
        console.log(error);

        res.status(500).json({
            error: error.message
        });
    }
});


// DELETE USUARIOS
app.delete("/usuarios/:id", verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        let pool = await sql.connect(config);
        await pool.request()
            .input("IdUsuario", sql.Int, id)
            .query(`
                DELETE FROM Usuarios
                WHERE IdUsuario = @IdUsuario
            `);
        res.json({
            mensaje: "Usuario eliminado correctamente"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: error.message
        });
    }
});


// =======================================================
// CRUD DE LIBROS
// =======================================================

// GET LIBROS
app.get("/libros", verificarToken, async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .query("SELECT * FROM Libros");
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            error: "Error al obtener los libros"
        });
    }
});


// POST LIBROS
app.post("/libros", verificarToken, async (req, res) => {
    try {
        const {
            Titulo,
            Autor,
            Genero,
            Editorial,
            AnioPublicacion,
            Cantidad
        } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input("Titulo", sql.NVarChar, Titulo)
            .input("Autor", sql.NVarChar, Autor)
            .input("Genero", sql.NVarChar, Genero)
            .input("Editorial", sql.NVarChar, Editorial)
            .input("AnioPublicacion", sql.Int, AnioPublicacion)
            .input("Cantidad", sql.Int, Cantidad)
            .query(`
                INSERT INTO Libros
                (
                    Titulo,
                    Autor,
                    Genero,
                    Editorial,
                    AnioPublicacion,
                    Cantidad
                )
                VALUES
                (
                    @Titulo,
                    @Autor,
                    @Genero,
                    @Editorial,
                    @AnioPublicacion,
                    @Cantidad
                )
            `);
        res.json({
            mensaje: "Libro agregado correctamente"
        });
    } catch (error) {
        res.status(500).json({
            error: "Error al agregar el libro"
        });
    }
});


// PUT LIBROS
app.put("/libros/:id", verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const {
            Titulo,
            Autor,
            Genero,
            Editorial,
            AnioPublicacion,
            Cantidad
        } = req.body;
        let pool = await sql.connect(config);
        await pool.request()
            .input("IdLibro", sql.Int, id)
            .input("Titulo", sql.NVarChar, Titulo)
            .input("Autor", sql.NVarChar, Autor)
            .input("Genero", sql.NVarChar, Genero)
            .input("Editorial", sql.NVarChar, Editorial)
            .input("AnioPublicacion", sql.Int, AnioPublicacion)
            .input("Cantidad", sql.Int, Cantidad)
            .query(`
                UPDATE Libros
                SET
                    Titulo = @Titulo,
                    Autor = @Autor,
                    Genero = @Genero,
                    Editorial = @Editorial,
                    AnioPublicacion = @AnioPublicacion,
                    Cantidad = @Cantidad
                WHERE IdLibro = @IdLibro
            `);
        res.json({
            mensaje: "Libro actualizado correctamente"
        });
    } catch (error) {
        res.status(500).json({
            error: "Error al actualizar el libro"
        });
    }
});

// DELETE LIBROS
app.delete("/libros/:id", verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        let pool = await sql.connect(config);
        await pool.request()
            .input("IdLibro", sql.Int, id)
            .query(`
                DELETE FROM Libros
                WHERE IdLibro = @IdLibro
            `);
        res.json({
            mensaje: "Libro eliminado correctamente"
        });
    } catch (error) {
        res.status(500).json({
            error: "Error al eliminar el libro"
        });
    }
});


// =======================================================
// CRUD DE PRÉSTAMOS
// =======================================================

// GET PRESTAMOS
app.get("/prestamos", verificarToken, async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .query(`
                SELECT
                    p.IdPrestamo,
                    p.IdUsuario,
                    p.IdLibro,
                    u.Nombre AS Usuario,
                    l.Titulo AS Libro,
                    p.FechatPrestamo,
                    p.FechaDevolucion,
                    p.Estado
                FROM Prestamos p
                INNER JOIN Usuarios u
                    ON p.IdUsuario = u.IdUsuario
                INNER JOIN Libros l
                    ON p.IdLibro = l.IdLibro
            `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// POST PRESTAMOS
app.post("/prestamos", verificarToken, async (req, res) => {

    const { IdUsuario, IdLibro } = req.body || {};

    try {

        const { IdUsuario, IdLibro } = req.body;

        let pool = await sql.connect(config);

        await pool.request()
            .input("IdUsuario", sql.Int, IdUsuario)
            .input("IdLibro", sql.Int, IdLibro)
            .execute("sp_RegistrarPrestamo");

        res.json({
            mensaje: "Préstamo registrado correctamente"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: error.message
        });
    }
});

// DEVOLVER PRESTAMO
app.put("/prestamos/:id/devolver", verificarToken, async (req, res) => {
    try {
        const { id } = req.params;
        let pool = await sql.connect(config);
        await pool.request()
            .input("IdPrestamo", sql.Int, id)
            .execute("sp_RegistrarDevolucion");
        res.json({
            mensaje: "Libro devuelto correctamente"
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: error.message
        });

    }
});


// ESTADÍSTICA DE LIBROS MÁS PRESTADOS
app.get("/estadisticas/libros-mas-prestados", verificarToken, async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .query(`
                SELECT 
                    l.Titulo,
                    COUNT(p.IdPrestamo) AS TotalPrestamos
                FROM Prestamos p
                INNER JOIN Libros l
                    ON p.IdLibro = l.IdLibro
                GROUP BY l.Titulo
                ORDER BY TotalPrestamos DESC
            `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// ESTADÍSTICA DE PRÉSTAMOS ACTIVOS
app.get("/estadisticas/prestamos", verificarToken, async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .query(`
                SELECT COUNT(IdPrestamo) AS PrestamosActivos
                FROM Prestamos
                WHERE Estado = 'Prestado'
            `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// REPORTE DE LIBROS PRESTADOS POR SEMANA
app.get("/estadisticas/prestamos-dia", verificarToken, async (req, res) => {
    try {
        const { semana } = req.query;

        let pool = await sql.connect(config);

        let result = await pool.request()
            .input("Semana", sql.Int, parseInt(semana) || 0)
            .query(`
                DECLARE @Hoy DATE = CAST(GETDATE() AS DATE);

                DECLARE @InicioSemana DATE =
                    DATEADD(
                        DAY,
                        -(DATEPART(WEEKDAY, @Hoy) - 1),
                        @Hoy
                    );

                DECLARE @FechaInicio DATE =
                    DATEADD(
                        WEEK,
                        -@Semana,
                        @InicioSemana
                    );

                DECLARE @FechaFin DATE =
                    DATEADD(
                        DAY,
                        6,
                        @FechaInicio
                    );

                SELECT
                    FechatPrestamo,
                    COUNT(IdPrestamo) AS TotalPrestamos
                FROM Prestamos
                WHERE FechatPrestamo BETWEEN @FechaInicio AND @FechaFin
                GROUP BY FechatPrestamo
                ORDER BY FechatPrestamo;
            `);

        res.json(result.recordset);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            error: error.message
        });
    }
});


// INICIAR SERVIDOR
app.listen(5000, () => {
    console.log("API corriendo en http://localhost:5000");
});