const express = require("express");
require("dotenv").config();
const cors = require("cors");
const { conectarDB } = require("./database"); 
const jwt = require("jsonwebtoken");


const app = express();
const PORT = 3001;

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/login", require("./routes/login"));
app.use("/api/signup", require("./routes/signup"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/logout", require("./routes/logout"));
app.use("/api/user", require("./routes/user"));
app.use("/api/refresh-token", require("./routes/refreshToken"));


app.post("/create", async (req, res) => {
    const origen = "Punto Fijo"
    const destino = req.body.destino;
    const duracion = req.body.duracion;
    const distancia = req.body.distancia;
    const precio = req.body.precio;
    const tipo = req.body.tipo;
    try {
        const pool = await conectarDB();
        const conex = await pool.getConnection();
        const [result] = await conex.query(
            "INSERT INTO rutas (origen, destino, duracion_estimada, distancia_km, precio, tipo_ruta) VALUES (?, ?, ?, ?, ?, ?)",
            [origen, destino, duracion, distancia, precio, tipo]
        );
        conex.release(); 
        res.status(201).json({ 
            message: "Ruta creada correctamente",
            id: result.insertId 
        });
    } catch (err) {
        console.error("Error al insertar ruta:", err);
        res.status(500).json({ error: "Error al crear la ruta" });
    }
});

app.post("/create/horario", async (req, res) => {
  const hora_salida = req.body.hora_salida;
  const id_ruta = req.body.id_ruta;
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      const [result] = await conex.query(
          "INSERT INTO horario (hora_salida, id_ruta) VALUES (?, ?)",
          [hora_salida, id_ruta]
      );
      conex.release(); 
      res.status(201).json({ 
          message: "horario creado correctamente",
          id: result.insertId 
      });
  } catch (err) {
      console.error("Error al insertar horario:", err);
      res.status(500).json({ error: "Error al crear el horario" });
  }
});

app.post("/create/transporte", async (req, res) => {
  const tipo_transporte = req.body.tipo_transporte;
  const placa = req.body.placa;
  const capacidad_pasajeros = req.body.capacidad_pasajeros;
  const estado = req.body.estado;
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      const [result] = await conex.query(
          "INSERT INTO transporte (tipo_transporte, placa, capacidad_pasajeros, estado) VALUES (?, ?, ?, ?)",
          [tipo_transporte, placa, capacidad_pasajeros, estado]
      );
      conex.release(); 
      res.status(201).json({ 
          message: "Transporte creada correctamente",
          id: result.insertId 
      });
  } catch (err) {
      console.error("Error al insertar transporte:", err);
      res.status(500).json({ error: "Error al crear el transporte" });
  }
});

app.post("/create/transporteHorario", async (req, res) => {
  const id_transporte = req.body.id_transporte;
  const id_horario = req.body.id_horario;

  if (!id_transporte || !id_horario) {
    return res.status(400).json({ error: "Los campos id_transporte e id_horario son obligatorios." });
  }

  try {
    const pool = await conectarDB();
    const conex = await pool.getConnection();
    const [result] = await conex.query(
      "INSERT INTO transporte_horario (id_transporte, id_horario) VALUES (?, ?)",
      [id_transporte, id_horario]
    );
    conex.release(); 
    res.status(201).json({ 
      message: "Transporte_horario creado correctamente",
      id: result.insertId 
    });
  } catch (err) {
    console.error("Error al insertar transporte_horario:", err);
    res.status(500).json({ error: "Error al crear el transporte_horario" });
  }
});

app.get("/horario", async (req, res) => {
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      const [results] = await conex.query("SELECT h.id_horario, h.hora_salida, h.id_ruta, r.destino FROM horario h JOIN rutas r ON h.id_ruta = r.id_ruta ");
      if (conex) conex.release(); 
      console.log(`${results.length} horarios obtenidos`);
      res.status(200).json(results);
  } catch (err) {
      console.error("Error al obtener horarios:", err);
      res.status(500).json({
          error: "Error al obtener las horarios",
          details: err.message
      });
  }
});

app.get("/transporte", async (req, res) => {
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      const [results] = await conex.query("SELECT * FROM transporte");
      conex.release(); 
      console.log(`${results.length} transportes obtenidos`);
      res.status(200).json(results);
  } catch (err) {
      console.error("Error al obtener transportes:", err);
      res.status(500).json({
          error: "Error al obtener las transportes",
          details: err.message
      });
  }
});

app.put("/update/horario", async (req, res) => {
  const id = req.body.id_horario;
  const hora_salida = req.body.hora_salida;
  const id_ruta = req.body.id_ruta;  
  
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      await conex.query(
          "UPDATE horario SET hora_salida = ?, id_ruta = ? WHERE id_horario = ?",
          [hora_salida, id_ruta, id]
      );
      conex.release(); 
      res.status(201).json({ message: "horario actualizado correctamente" });
  } catch (err) {
      console.error("Error al actualizar horario:", err);
      res.status(500).json({ error: "Error al actualizar el horario" });
  }
});

app.put("/update/transporte", async (req, res) => {
  const id = req.body.id_transporte;
  const tipo_transporte = req.body.tipo_transporte;
  const placa = req.body.placa;  
  const capacidad_pasajeros = req.body.capacidad_pasajeros;  
  const estado = req.body.estado;  
  
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      await conex.query(
          "UPDATE transporte SET tipo_transporte = ?, placa = ?, capacidad_pasajeros = ?, estado = ? WHERE id_transporte = ?",
          [tipo_transporte, placa, capacidad_pasajeros, estado, id]
      );
      conex.release(); 
      res.status(201).json({ message: "transporte actualizado correctamente" });
  } catch (err) {
      console.error("Error al actualizar transporte:", err);
      res.status(500).json({ error: "Error al actualizar el transporte" });
  }
});

app.put("/update/transporteHorario", async (req, res) => {
  const id = req.body.id_trasnporte_horario;
  const id_transporte = req.body.id_transporte;
  const id_horario = req.body.id_horario;  
  
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      await conex.query(
          "UPDATE transporte_horario SET id_transporte = ?, id_horario = ? WHERE id_trasnporte_horario = ?",
          [id_transporte, id_horario, id]
      );
      conex.release(); 
      res.status(201).json({ message: "transporte_horario actualizado correctamente" });
  } catch (err) {
      console.error("Error al actualizar transporte_horario:", err);
      res.status(500).json({ error: "Error al actualizar el transporte_horario" });
  }
});

app.get("/rutas", async (req, res) => {
    try {
        const pool = await conectarDB();
        const conex = await pool.getConnection();
        const [results] = await conex.query("SELECT * FROM rutas");
        conex.release(); 
        console.log(`${results.length} rutas obtenidas`);
        res.status(200).json(results);
    } catch (err) {
        console.error("Error al obtener rutas:", err);
        res.status(500).json({
            error: "Error al obtener las rutas",
            details: err.message
        });
    }
});

app.get("/transporte_horario", async (req, res) => {
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      const [results] = await conex.query("SELECT * FROM transporte_horario;");
      conex.release(); 
      console.log(`${results.length} transporte_horario obtenidos`);
      res.status(200).json(results);
  } catch (err) {
      console.error("Error al obtener transporte_horarios:", err);
      res.status(500).json({
          error: "Error al obtener los transportes_horarios",
          details: err.message
      });
  }
});

app.put("/update", async (req, res) => {
    
    const id = req.body.id;
    const origen = "Punto Fijo";
    const destino = req.body.destino;
    const duracion = req.body.duracion;
    const distancia = req.body.distancia;
    const precio = req.body.precio;
    const estado = req.body.estado;
    const tipo = req.body.tipo;
    try {
        const pool = await conectarDB();
        const conex = await pool.getConnection();
        await conex.query(
            "UPDATE rutas SET origen = ?, destino = ?, duracion_estimada = ?, distancia_km = ?, precio = ?, tipo_ruta = ? WHERE id_ruta = ?",
            [origen, destino, duracion, distancia, precio, tipo, id]
        );
        conex.release(); 
        res.status(201).json({ message: "Ruta actualizada correctamente" });
    } catch (err) {
        console.error("Error al actualizar ruta:", err);
        res.status(500).json({ error: "Error al actualizar la ruta" });
    }
});

app.delete("/delete/:id", async (req, res) => {
    
    const id = req.params.id;
    try {
        const pool = await conectarDB();
        const conex = await pool.getConnection();
        await conex.query(
            "DELETE FROM rutas WHERE id_ruta = ?",
            [id]
        );
        conex.release(); 
        res.status(201).json({ message: "Ruta eliminada correctamente" });
    } catch (err) {
        console.error("Error al eliminar ruta:", err);
        res.status(500).json({ error: "Error al eliminar la ruta" });
    }
});

app.delete("/delete/horario/:id", async (req, res) => {
    
  const id = req.params.id;
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      await conex.query(
          "DELETE FROM horario WHERE id_horario = ?",
          [id]
      );
      conex.release(); 
      res.status(201).json({ message: "horario eliminado correctamente" });
  } catch (err) {
      console.error("Error al eliminar horario:", err);
      res.status(500).json({ error: "Error al eliminar el horario" });
  }
});

app.delete("/delete/transporte/:id", async (req, res) => {
    
  const id = req.params.id;
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      await conex.query(
          "DELETE FROM transporte WHERE id_transporte = ?",
          [id]
      );
      conex.release(); 
      res.status(201).json({ message: "transporte eliminado correctamente" });
  } catch (err) {
      console.error("Error al eliminar transporte:", err);
      res.status(500).json({ error: "Error al eliminar el transporte" });
  }
});

app.delete("/delete/transporteHorario/:id", async (req, res) => {
    
  const id = req.params.id;
  try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      await conex.query(
          "DELETE FROM transporte_horario WHERE id_trasnporte_horario = ?",
          [id]
      );
      conex.release(); 
      res.status(201).json({ message: "transporte_horario eliminado correctamente" });
  } catch (err) {
      console.error("Error al eliminar transporte_horario:", err);
      res.status(500).json({ error: "Error al eliminar el transporte_horario" });
  }
});

app.get("/horarios/:idRuta", async (req, res) => {
    try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      const [results] = await conex.query(
        "SELECT id_horario, DATE_FORMAT(hora_salida, '%H:%i:%s') AS hora_salida FROM horario WHERE id_ruta = ?",
        [req.params.idRuta]
      );
      conex.release();
      res.status(200).json(results);
    } catch (err) {
      console.error("Error al obtener horarios:", err);
      res.status(500).json({ error: "Error al obtener horarios" });
    }
  });

app.get("/transportes/:idHorario", async (req, res) => {
  try {
    const pool = await conectarDB();
    const conex = await pool.getConnection();
    const [results] = await conex.query(`
      SELECT t.* FROM transporte t
      JOIN transporte_horario th ON t.id_transporte = th.id_transporte
      WHERE th.id_horario = ?
    `, [req.params.idHorario]);
    conex.release();
    res.status(200).json(results);
  } catch (err) {
    console.error("Error al obtener transportes:", err);
    res.status(500).json({ error: "Error al obtener transportes" });
  }
});


app.post("/asignaciones", async (req, res) => {
  const pool = await conectarDB();
  const conex = await pool.getConnection();
  
  try {
    await conex.beginTransaction(); 


    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: "No autorizado" });
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || 'secret');
    const id_usuario = decoded.id;

    const { id_ruta, id_horario, id_transporte, fecha_reserva } = req.body;

    const [disponibilidad] = await conex.query(
      `SELECT COUNT(*) as count FROM asignación a
       JOIN reservas r ON a.id_asignacion = r.id_asignacion
       WHERE a.id_horario = ? AND a.id_transporte = ? AND a.fecha_reserva = ?`,
      [id_horario, id_transporte, fecha_reserva]
    );

    const [capacidad] = await conex.query(
      "SELECT capacidad_pasajeros FROM transporte WHERE id_transporte = ?",
      [id_transporte]
    );

    if (disponibilidad[0].count >= capacidad[0].capacidad_pasajeros) {
      return res.status(400).json({ error: "No hay disponibilidad para esta fecha y transporte" });
    }

    const [asignacionResult] = await conex.query(
      "INSERT INTO asignación (id_ruta, id_horario, id_transporte, fecha_reserva) VALUES (?, ?, ?, ?)",
      [id_ruta, id_horario, id_transporte, fecha_reserva]
    );

    const id_asignacion = asignacionResult.insertId;

    await conex.query(
      "INSERT INTO reservas (id_asignacion, id_usuario) VALUES (?, ?)",
      [id_asignacion, id_usuario] 
    );

    const [reservaCompleta] = await conex.query(
      `SELECT ru.destino, ru.precio, a.fecha_reserva, re.fecha_creacion, 
        ru.duracion_estimada, ho.hora_salida, t.tipo_transporte AS linea, t.capacidad_pasajeros,
        u.email, u.nombre
        FROM reservas re
        JOIN asignación a ON re.id_asignacion = a.id_asignacion
        JOIN rutas ru ON ru.id_ruta = a.id_ruta
        JOIN horario ho ON ho.id_horario = a.id_horario
        JOIN transporte t ON t.id_transporte = a.id_transporte
        JOIN usuarios u ON re.id_usuario = u.id_usuario
        WHERE re.id_reserva = LAST_INSERT_ID()`
    );

    await conex.commit(); 

    res.status(201).json({ 
      message: "Reserva creada correctamente",
      reserva: reservaCompleta[0]
    });
  } catch (err) {
    await conex.rollback();
    console.error("Error al crear reserva:", err);
    
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: "Token inválido" });
    }
    
    res.status(500).json({ error: "Error al crear la reserva" });
  } finally {
    conex.release();
  }
});

app.get("/reservas/usuario", async (req, res) => {
  try {

    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: "No autorizado" });
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || 'secret');
    const id_usuario = decoded.id;

    const pool = await conectarDB();
    const conex = await pool.getConnection();
    
    const [results] = await conex.query(
      `SELECT  re.id_reserva, ru.id_ruta, ho.id_horario, a.id_asignacion, t.id_transporte, u.nombre, u.telefono, u.email, ru.destino, ru.precio, a.fecha_reserva, re.fecha_creacion, 
       ru.duracion_estimada, ho.hora_salida, t.tipo_transporte
       FROM reservas re
       JOIN asignación a ON re.id_asignacion = a.id_asignacion
       JOIN rutas ru ON ru.id_ruta = a.id_ruta
       JOIN horario ho ON ho.id_horario = a.id_horario
       JOIN transporte t ON t.id_transporte = a.id_transporte
       JOIN usuarios u ON re.id_usuario = u.id_usuario
       WHERE re.id_usuario = ?`,
      [id_usuario]
    );
    
    conex.release();
    res.status(200).json(results);
  } catch (err) {
    console.error("Error al obtener reservas:", err);
    
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: "Token inválido" });
    }
    
    res.status(500).json({ error: "Error al obtener las reservas" });
  }
});


  app.put("/asignaciones/:id", async (req, res) => {

    try {
      const idAsignacion = req.params.id;
      
      if (!idAsignacion || isNaN(idAsignacion)) {
        return res.status(400).json({ error: "ID de asignación inválido" });
      }
   
      const { id_ruta, id_horario, id_transporte, fecha_reserva } = req.body;
      const pool = await conectarDB();
      const conex = await pool.getConnection();
      
      await conex.query(
        "UPDATE asignación SET id_ruta = ?, id_horario = ?, id_transporte = ?, fecha_reserva = ? WHERE id_asignacion = ?",
        [id_ruta, id_horario, id_transporte, fecha_reserva, idAsignacion]
      );
      
      conex.release();
      res.status(200).json({ message: "Asignación actualizada correctamente" });
    } catch (err) {
      console.error("Error al actualizar asignación:", err);
      res.status(500).json({ error: "Error al actualizar la asignación" });
    }
  });

  app.delete("/reservas/:id", async (req, res) => {
    let conex; 
    try {
      const pool = await conectarDB();
      conex = await pool.getConnection(); 
      
      await conex.beginTransaction();
  
      const [reserva] = await conex.query(
        `SELECT re.*, a.*, ru.destino, ru.precio, ho.hora_salida, t.tipo_transporte, u.nombre, u.telefono, u.email
         FROM reservas re
         JOIN asignación a ON re.id_asignacion = a.id_asignacion
         JOIN rutas ru ON ru.id_ruta = a.id_ruta
         JOIN horario ho ON ho.id_horario = a.id_horario
         JOIN transporte t ON t.id_transporte = a.id_transporte
         JOIN usuarios u ON re.id_usuario = u.id_usuario
         WHERE re.id_reserva = ?`,
        [req.params.id]
      );
  
      if (!reserva[0]) {
        await conex.rollback();
        conex.release();
        return res.status(404).json({ error: "Reserva no encontrada" });
      }
  
      await conex.query(
        `INSERT INTO reservas_canceladas 
         (id_reserva_original, id_asignacion, id_usuario, fecha_creacion, fecha_cancelacion, datos_reserva)
         VALUES (?, ?, ?, ?, NOW(), ?)`,
        [
          req.params.id,
          reserva[0].id_asignacion,
          reserva[0].id_usuario,
          reserva[0].fecha_creacion,
          JSON.stringify(reserva[0])
        ]
      );
  
      await conex.query(
        "DELETE FROM reservas WHERE id_reserva = ?",
        [req.params.id]
      );
  
      await conex.query(
        "DELETE FROM asignación WHERE id_asignacion = ?",
        [reserva[0].id_asignacion]
      );
  
      await conex.commit();
      conex.release();
      res.status(200).json({ message: "Reserva cancelada correctamente" });
    } catch (err) {
      if (conex) await conex.rollback(); 
      console.error("Error al cancelar reserva:", err);
      res.status(500).json({ error: "Error al cancelar la reserva" });
    } finally {
      conex.release();
    }
  });


  app.get("/reservas/todas", async (req, res) => {
    try {
      const pool = await conectarDB();
      const conex = await pool.getConnection();
  
     
      const [reservasActivas] = await conex.query(`
        SELECT re.id_reserva, ru.id_ruta, ho.id_horario, a.id_asignacion, t.id_transporte, 
               u.nombre, u.telefono, u.email, ru.destino, ru.precio, 
               a.fecha_reserva, re.fecha_creacion, ru.duracion_estimada, 
               ho.hora_salida, t.tipo_transporte
        FROM reservas re
        JOIN asignación a ON re.id_asignacion = a.id_asignacion
        JOIN rutas ru ON ru.id_ruta = a.id_ruta
        JOIN horario ho ON ho.id_horario = a.id_horario
        JOIN transporte t ON t.id_transporte = a.id_transporte
        JOIN usuarios u ON re.id_usuario = u.id_usuario
        WHERE NOT EXISTS (
          SELECT 1 FROM reservas_canceladas rc 
          WHERE rc.id_reserva_original = re.id_reserva
        )
      `);
  
      
      const [reservasCanceladas] = await conex.query(`
        SELECT rc.id_cancelacion, rc.id_reserva_original AS id_reserva, 
               rc.id_asignacion, rc.id_usuario, rc.fecha_creacion, 
               rc.fecha_cancelacion, 
               JSON_EXTRACT(rc.datos_reserva, '$.destino') AS destino,
               JSON_EXTRACT(rc.datos_reserva, '$.tipo_transporte') AS tipo_transporte,
               JSON_EXTRACT(rc.datos_reserva, '$.hora_salida') AS hora_salida,
               JSON_EXTRACT(rc.datos_reserva, '$.fecha_reserva') AS fecha_reserva,
               JSON_EXTRACT(rc.datos_reserva, '$.nombre') AS nombre,
               JSON_EXTRACT(rc.datos_reserva, '$.telefono') AS telefono,
               JSON_EXTRACT(rc.datos_reserva, '$.email') AS email
        FROM reservas_canceladas rc
      `);
  
      
      const reservasActivasConEstado = reservasActivas.map(r => ({ 
        ...r, 
        estado: "Confirmada" 
      }));
  
      const reservasCanceladasProcesadas = reservasCanceladas.map(r => {
        const datosReserva = {
          destino: r.destino || null,
          tipo_transporte: r.tipo_transporte || null,
          hora_salida: r.hora_salida || null,
          fecha_reserva: r.fecha_reserva || null,
          nombre: r.nombre || null,
          telefono: r.telefono || null,
          email: r.email || null
        };
  
        return {
          ...datosReserva,
          id_reserva: r.id_reserva,
          id_asignacion: r.id_asignacion,
          id_usuario: r.id_usuario,
          fecha_creacion: r.fecha_creacion,
          fecha_cancelacion: r.fecha_cancelacion,
          estado: "Cancelada"
        };
      });
  
      conex.release();
      res.status(200).json([...reservasActivasConEstado, ...reservasCanceladasProcesadas]);
    } catch (err) {
      console.error("Error al obtener todas las reservas:", err);
      res.status(500).json({ error: "Error al obtener todas las reservas" });
    }
  });


app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
   