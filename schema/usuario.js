const { conectarDB } = require("../database");
const bcrypt = require("bcrypt");

async function registrarUsuario(nombre, email, telefono, username, contraseñaHash) {
    const conex = await conectarDB();
    console.log("✅ Conexión establecida con la base de datos.");
    await conex.query(
        "INSERT INTO usuarios (nombre, email, telefono, username, contraseña) VALUES (?, ?, ?, ?, ?)", 
        [nombre, email, telefono, username, contraseñaHash]
    );
    console.log("✅ Usuario registrado correctamente!");
}


module.exports = { registrarUsuario };