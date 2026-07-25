require("dotenv").config();
const express = require("express"); 
const router = express.Router(); 
const { jsonResponse } = require("../lib/jsonResponse");
const { conectarDB } = require("../database");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');

router.post("/", async (req, res) => {
    const { usuario, contraseña } = req.body;

    if (!usuario || !contraseña) {
        return res.status(400).json(jsonResponse(400, { error: "Datos requeridos." })); 
    }   

    const pool = await conectarDB(); 
    const conex = await pool.getConnection(); 

    try {
        const [rows] = await conex.query(
            "SELECT id_usuario, nombre, contraseña, id_tipo FROM usuarios WHERE username = ?", 
            [usuario]
        );

        if (rows.length === 0) {
            return res.status(404).json(jsonResponse(404, { error: "Usuario no encontrado." }));
        }

        const { id_usuario, nombre, contraseña: hashAlmacenado, id_tipo } = rows[0];

        const contraseñaCorrecta = await bcrypt.compare(contraseña, hashAlmacenado);
        if (!contraseñaCorrecta) {
            return res.status(401).json(jsonResponse(401, { error: "Credenciales incorrectas." }));
        }

        const accessToken = jwt.sign(
            { id: id_usuario, username: usuario }, 
            process.env.ACCESS_TOKEN_SECRET || 'secret', 
            { expiresIn: '25m' }
        );
        
        const refreshToken = jwt.sign(
            { id: id_usuario, username: usuario },
            process.env.REFRESH_TOKEN_SECRET || 'secretrefresh',
            { expiresIn: '7d' }
        );

        const user = { 
            id: id_usuario,
            nombreCompleto: nombre, 
            username: usuario, 
            tipo_id: id_tipo 
        };

        await conex.query(
            "INSERT INTO refresh_tokens (id_usuario, token) VALUES (?, ?) ON DUPLICATE KEY UPDATE token = VALUES(token)",
            [id_usuario, refreshToken]
        );

        return res.status(200).json(jsonResponse(200, { 
            user, 
            accessToken, 
            refreshToken 
        }));
    } catch (error) {
        console.error(error);
        return res.status(500).json(jsonResponse(500, { error: "Error en el servidor." }));
    } finally {
        if (conex) conex.release(); 
    }
}); 

module.exports = router; 