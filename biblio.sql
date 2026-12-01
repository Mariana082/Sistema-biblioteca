CREATE DATABASE Biblio;
GO

USE Biblio
GO

--Creacion de tablas
CREATE TABLE Usuarios (
	IdUsuario INT IDENTITY(1,1) PRIMARY KEY,
	Nombre VARCHAR(100) NOT NULL,
	Email VARCHAR (100) NOT NULL UNIQUE,
	Password VARCHAR(50) NOT NULL,
	Rol VARCHAR (20) NOT NULL

);

CREATE TABLE Libros(
	IdLibro INT IDENTITY (1,1) PRIMARY KEY,
	Titulo  VARCHAR(150) NOT NULL,
	Autor VARCHAR (100) NOT NULL,
	Genero VARCHAR(50) NOT NULL,
	Editorial VARCHAR (100),
	AnioPublicacion INT,
	Cantidad INT NOT NULL
);

CREATE TABLE Prestamos (
	IdPrestamo INT  IDENTITY(1,1) PRIMARY KEY,
	IdUsuario INT NOT NULL,
	IdLibro INT NOT NULL,
	FechatPrestamo DATE NOT NULL,
	FechaDevolucion DATE,
	Estado VARCHAR (20) NOT NULL,

	CONSTRAINT FK_Prestamos_Usuarios
		FOREIGN KEY (IdUsuario)
		REFERENCES Usuarios(IdUsuario),

	CONSTRAINT FK_Prestamos_Libros
		FOREIGN KEY (IdLibro)
		REFERENCES Libros(IdLibro)
);


--Datos de prueba
INSERT INTO Usuarios (Nombre, Email, Password, Rol)
VALUES
('Mariana', 'mariana@gmail.com', '123456', 'Administrador'),
('Kevin', 'kevin@gmail.com', '123456', 'Usuario'),
('Ana', 'ana@gmail.com', '123456', 'Usuario');
GO

INSERT INTO Libros
(Titulo, Autor, Genero, Editorial, AnioPublicacion, Cantidad)
VALUES
('El Principito', 'Antoine de Saint-Exupéry', 'Fantasía', 'Salamandra', 1943, 5),
('Cien años de soledad', 'Gabriel García Márquez', 'Novela', 'Sudamericana', 1967, 3),
('Harry Potter y la piedra filosofal', 'J.K. Rowling', 'Fantasía', 'Salamandra', 1997, 4);
GO

INSERT INTO Prestamos
(IdUsuario, IdLibro, FechatPrestamo, FechaDevolucion, Estado)
VALUES
(1, 1, GETDATE(), NULL, 'Prestado'),
(2, 2, GETDATE(), NULL, 'Prestado');
GO

SELECT * FROM Usuarios;
GO

SELECT * FROM Libros;
GO

SELECT * FROM Prestamos;
GO

SELECT
    p.IdPrestamo,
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
GO

--Procedimientos Almacenado 
   --1.Obtener todos los libros
CREATE PROCEDURE sp_ObtenerLibros
AS
BEGIN
    SELECT
        IdLibro,
        Titulo,
        Autor,
        Genero,
        Editorial,
        AnioPublicacion,
        Cantidad
    FROM Libros;
END;
GO

    -- 2. Registrar un préstamo
CREATE PROCEDURE sp_RegistrarPrestamo
    @IdUsuario INT,
    @IdLibro INT
AS
BEGIN
    BEGIN TRY
         BEGIN TRANSACTION;
        IF EXISTS (
            SELECT 1
            FROM Libros
            WHERE IdLibro = @IdLibro
            AND Cantidad > 0
            )
            BEGIN 

    INSERT INTO Prestamos
    (
        IdUsuario,
        IdLibro,
        FechatPrestamo,
        Estado
    )
    VALUES
    (
        @IdUsuario,
        @IdLibro,
        GETDATE(),
        'Prestado'
    );

    UPDATE Libros
    SET Cantidad = Cantidad - 1
    WHERE IdLibro = @IdLibro;

    COMMIT TRANSACTION;
    END
    ELSE
    BEGIN
        IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
    END 
 END TRY
     BEGIN CATCH
        ROLLBACK TRANSACTION;
    END CATCH;
END;
GO

    -- 3. Registrar una devolución
CREATE PROCEDURE sp_RegistrarDevolucion
    @IdPrestamo INT
AS
BEGIN
    BEGIN TRY 
        BEGIN TRANSACTION;
        IF EXISTS (
          SELECT 1
          FROM Prestamos
          WHERE IdPrestamo = @IdPrestamo
          AND Estado = 'Prestado'
        )
        BEGIN
        UPDATE Prestamos
        SET
            FechaDevolucion = GETDATE(),
            Estado = 'Devuelto'
        WHERE IdPrestamo = @IdPrestamo;

        UPDATE Libros
        SET Cantidad = Cantidad + 1
        WHERE IdLibro = (
            SELECT IdLibro
            FROM Prestamos
            WHERE IdPrestamo = @IdPrestamo
            );
         COMMIT TRANSACTION;

        END
        ELSE
        BEGIN
            ROLLBACK TRANSACTION;
        END
    END TRY
    BEGIN CATCH
       ROLLBACK TRANSACTION;
    END CATCH;
END;
GO

--Triggers 

    -- 1. Evitar que la cantidad de libros sea negativa
CREATE TRIGGER trg_EvitarCantidadNegativa
ON Libros
AFTER UPDATE
AS
BEGIN
    IF EXISTS (
        SELECT 1
        FROM inserted
        WHERE Cantidad < 0
    )
    BEGIN
        ROLLBACK TRANSACTION;
    END;
END;
GO
    -- 2. Evitar eliminar usuarios que tengan préstamos
CREATE TRIGGER trg_EvitarEliminarUsuario
ON Usuarios
INSTEAD OF DELETE
AS
BEGIN
    IF EXISTS (
        SELECT 1
        FROM Prestamos p
        INNER JOIN deleted d
            ON p.IdUsuario = d.IdUsuario
    )
    BEGIN
        ROLLBACK TRANSACTION;
    END
    ELSE
    BEGIN
        DELETE FROM Usuarios
        WHERE IdUsuario IN (
            SELECT idUsuario
            FROM deleted
        );
    END;
END;
GO


--  6. USUARIOS Y ROLES

-- Crear rol para administradores
CREATE ROLE Administrador;
GO

-- Crear rol para usuarios de la biblioteca
CREATE ROLE UsuarioBiblioteca;
GO

-- Permisos para el administrador
GRANT SELECT, INSERT, UPDATE, DELETE
ON Usuarios TO Administrador;

GRANT SELECT, INSERT, UPDATE, DELETE
ON Libros TO Administrador;

GRANT SELECT, INSERT, UPDATE, DELETE
ON Prestamos TO Administrador;
GO

-- Permisos para el usuario de biblioteca
GRANT SELECT
ON Usuarios TO UsuarioBiblioteca;

GRANT SELECT
ON Libros TO UsuarioBiblioteca;

GRANT SELECT
ON Prestamos TO UsuarioBiblioteca;
GO

-- Crear usuario administrador
CREATE USER admin_biblioteca WITHOUT LOGIN;
GO

-- Crear usuario de biblioteca
CREATE USER usuario_biblioteca WITHOUT LOGIN;
GO

-- Agregar usuarios a sus roles
ALTER ROLE Administrador
ADD MEMBER admin_biblioteca;
GO

ALTER ROLE UsuarioBiblioteca
ADD MEMBER usuario_biblioteca;
GO