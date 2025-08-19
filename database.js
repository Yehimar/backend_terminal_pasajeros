const mysql = require("mysql2/promise");

const conectarDB = async () => {
    const pool = mysql.createPool({
        host: "localhost",
        port: 3307, 
        user: "root",
        password: "Misu31525632**",
        database: "terminal_pasajeros",
        waitForConnections: true,
        connectionLimit: 30,
        queueLimit: 0
    });
    console.log("✅ Pool de conexiones creado.");
    return pool; 
}; 


module.exports = { conectarDB };