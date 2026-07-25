const mysql = require("mysql2/promise");
require("dotenv").config();

const conectarDB = async () => {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        waitForConnections: true,
        connectionLimit: 30,
        queueLimit: 0
    });
    console.log("✅ Pool de conexiones creado.");
    return pool; 
}; 

module.exports = { conectarDB };