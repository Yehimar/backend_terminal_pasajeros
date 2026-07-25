const { jsonResponse } = require("../lib/jsonResponse");
require("dotenv").config();
const { registrarUsuario } = require("../schema/usuario");
const bcrypt = require("bcrypt");


const router = require("express").Router();

router.post("/", async (req, res) =>{
    console.log("Datos recibidos:", req.body)
    const { nombre, email, telefono, username, contraseña } = req.body;

    if(!!!nombre || !!!email || !!!telefono || !!!username || !!!contraseña) {
    return res.status(400).json(jsonResponse(400, { error: "Datos requeridos" }));
    }

    try {
        const contraseñaHash = await bcrypt.hash(contraseña, 10);
        await registrarUsuario(nombre, email, telefono, username, contraseñaHash); 

    return res.status(200).json(jsonResponse(200, { mensaje: "Usuario creado exitosamente!" }))
    }catch (error) {
            console.error("Error al registrar usuario:", error);
            res.status(500).json({ error: "❌ Error en el servidor" });
        }
});

module.exports = router;

