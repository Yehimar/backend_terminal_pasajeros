const express = require("express");
require("dotenv").config();
const router = express.Router();
const { conectarDB } = require("../database");

router.post("/", async (req, res) => {
    const { refreshToken } = req.body;
    let conex;

    try {
        if (!refreshToken) {
            return res.status(400).json({ error: "Refresh token requerido" });
        }

        conex = await conectarDB().getConnection();
        await conex.query(
            "DELETE FROM refresh_tokens WHERE token = ?",
            [refreshToken]
        );

        res.status(200).json({ message: "Sesión cerrada correctamente" });
    } catch (error) {
        console.error("Error durante logout:", error);
        res.status(500).json({ error: "Error al cerrar sesión" });
    } finally {
        if (conex) await conex.release();
    }
});

module.exports = router;