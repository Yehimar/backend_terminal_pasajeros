const express = require("express");
require("dotenv").config();
const router = express.Router();
const jwt = require('jsonwebtoken');
const { jsonResponse } = require("../lib/jsonResponse");
const { conectarDB } = require("../database");

router.post("/", async (req, res) => {
    console.log("Solicitud de refresh token recibida"); 
    
    const { refreshToken } = req.body;
    console.log("Refresh token recibido:", refreshToken); 

    if (!refreshToken) {
        console.log("Error: Refresh token no proporcionado"); 
        return res.status(401).json(jsonResponse(401, { 
            error: "Refresh token requerido" 
        }));
    }

    let conex;
    try {
        console.log("Verificando refresh token..."); 
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET || 'secretrefresh');
        console.log("Token decodificado:", decoded); 
        
        conex = await conectarDB().getConnection();
        
        console.log("Buscando token en BD..."); 
        const [tokenValido] = await conex.query(
            "SELECT id_usuario FROM refresh_tokens WHERE token = ? AND id_usuario = ?",
            [refreshToken, decoded.id]
        );

        if (tokenValido.length === 0) {
            console.log("Error: Token no encontrado en BD"); 
            return res.status(403).json(jsonResponse(403, { 
                error: "Refresh token inválido o revocado" 
            }));
        }

        console.log("Obteniendo datos de usuario..."); 
        const [rows] = await conex.query(
            "SELECT id_usuario, username, nombre, id_tipo FROM usuarios WHERE id_usuario = ?", 
            [decoded.id]
        );

        if (rows.length === 0) {
            console.log("Error: Usuario no encontrado");
            return res.status(401).json(jsonResponse(401, { 
                error: "Usuario no encontrado" 
            }));
        }

        const user = rows[0];
        console.log("Generando nuevo access token para:", user.username); 
        
        const newAccessToken = jwt.sign(
            { id: user.id_usuario, username: user.username }, 
            process.env.ACCESS_TOKEN_SECRET || 'secret', 
            { expiresIn: '15m' }
        );

        console.log("Nuevo access token generado"); 
        res.status(200).json(jsonResponse(200, { 
            accessToken: newAccessToken,
            user: {
                id: user.id_usuario,
                nombreCompleto: user.nombre,
                username: user.username,
                tipo_id: user.id_tipo
            }
        }));
    } catch (error) {
        console.error("Error en refresh token endpoint:", error); 
        
        if (error.name === 'TokenExpiredError') {
            return res.status(403).json(jsonResponse(403, { 
                error: "Refresh token expirado. Por favor inicie sesión nuevamente.",
                expired: true
            }));
        }
        
        res.status(403).json(jsonResponse(403, { 
            error: "Token inválido",
            details: error.message 
        }));
    } finally {
        if (conex) await conex.release();
    }
});

module.exports = router;