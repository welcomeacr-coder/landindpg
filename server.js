import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import pkg from "pg";

const { Pool } = pkg;

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Substitua aqui pela URL real do Postgres que você vai usar para teste local
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Testa conexão
(async () => {
  try {
    const client = await pool.connect();
    console.log("✅ Conectado ao Postgres!");
    client.release();
  } catch (err) {
    console.error("❌ Erro ao conectar ao Postgres:", err.message);
  }
})();

// Rota raiz
app.get("/", (req, res) => {
  res.send("Servidor online! 🚀 (Postgres)");
});

// Listar clientes
app.get("/api/clientes", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM clientes ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar clientes:", err);
    res.status(500).json({ error: "Erro no servidor" });
  }
});

// Inserir cliente
app.post("/api/clientes", async (req, res) => {
  const { nome, email } = req.body;
  if (!nome || !email) return res.status(400).json({ error: "Nome e email são obrigatórios" });

  try {
    const result = await pool.query(
      "INSERT INTO clientes (nome, email) VALUES ($1, $2) RETURNING id, nome, email, criado_em",
      [nome, email]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Erro ao inserir cliente:", err);
    res.status(500).json({ error: "Erro ao salvar no banco" });
  }
});

app.listen(port, () => {
  console.log(`🚀 Servidor rodando na porta ${port}`);
});
