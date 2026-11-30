// The problem: The React app needs a way to read and write contacts in MySQL,
// and it also needs to know if a name already exists before saving a new contact.

// The plan: An Express API with a few REST endpoints, talking to MySQL through a
// connection pool. Phones live in their own table, so one contact can have many.

// The Pseudocode:
// 1. GET /contatos sends every contact with its phones grouped
//    (with ?nome=Ana it only sends the contacts named Ana, that's the duplicate check)
// 2. POST /contatos creates a new contact together with its first phone
// 3. POST /contatos/:idContato/telefones adds one more phone to a contact that already exists

// required basic lines
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// Same rule as the input in the form: numbers, spaces, ( ) + and -, from 8 to 20 characters
const phonePattern = /^[\d\s()+-]{8,20}$/;

// Basic Functions

// Trims everything, so " Ana " and "Ana" count as the same name
function inputCleaner(value) {
  return typeof value === "string" ? value.trim() : "";
}

// MySQL gives us one row per phone, so we glue the phones of the same contact together
function contactGrouper(rows) {
  const contactMap = new Map();

  for (const row of rows) {
    if (!contactMap.has(row.idContato)) {
      contactMap.set(row.idContato, {
        idContato: row.idContato,
        nome: row.nome,
        sobrenome: row.sobrenome,
        telefones: [],
      });
    }

    // The LEFT JOIN brings null when the contact has no phone, so we skip it
    if (row.idTelefone !== null) {
      contactMap.get(row.idContato).telefones.push({
        idTelefone: row.idTelefone,
        numero: row.numero,
      });
    }
  }

  return [...contactMap.values()];
}

// REST endpoints

app.get("/contatos", async (req, res) => {
  const nome = inputCleaner(req.query.nome);
  const params = [];

  let sql = `
    SELECT c.idContato, c.nome, c.sobrenome, t.idTelefone, t.numero
    FROM contatos c
    LEFT JOIN telefones t ON t.idContato = c.idContato`;

  // If a name was sent, we only want the contacts with that same name.
  // MySQL compares ignoring upper/lower case, so "ana" finds "Ana" too
  if (nome) {
    sql += " WHERE c.nome = ?";
    params.push(nome);
  }

  sql += " ORDER BY c.nome, c.sobrenome, c.idContato, t.idTelefone";

  try {
    const [rows] = await db.query(sql, params);
    res.json(contactGrouper(rows));
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Não consegui buscar os contatos no banco." });
  }
});

app.post("/contatos", async (req, res) => {
  const { nome, sobrenome, telefone } = req.body || {};
  const cleanNome = inputCleaner(nome);
  const cleanSobrenome = inputCleaner(sobrenome);
  const cleanTelefone = inputCleaner(telefone);

  if (!cleanNome || !cleanSobrenome || !cleanTelefone) {
    return res
      .status(400)
      .json({ error: "Nome, sobrenome e telefone são obrigatórios." });
  }

  if (cleanNome.length > 100 || cleanSobrenome.length > 100) {
    return res
      .status(400)
      .json({ error: "Nome e sobrenome podem ter até 100 caracteres." });
  }

  if (!phonePattern.test(cleanTelefone)) {
    return res.status(400).json({ error: "Esse telefone não parece válido." });
  }

  // A transaction, so we never end up with a contact without its phone
  // if something breaks in the middle of the two INSERTs
  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [contactResult] = await connection.query(
      "INSERT INTO contatos (nome, sobrenome) VALUES (?, ?)",
      [cleanNome, cleanSobrenome],
    );
    const [phoneResult] = await connection.query(
      "INSERT INTO telefones (numero, idContato) VALUES (?, ?)",
      [cleanTelefone, contactResult.insertId],
    );

    await connection.commit();

    res.status(201).json({
      idContato: contactResult.insertId,
      nome: cleanNome,
      sobrenome: cleanSobrenome,
      telefones: [{ idTelefone: phoneResult.insertId, numero: cleanTelefone }],
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error(error);
    res.status(500).json({ error: "Não consegui salvar o contato." });
  } finally {
    if (connection) connection.release();
  }
});

app.post("/contatos/:idContato/telefones", async (req, res) => {
  const idContato = Number(req.params.idContato);
  const cleanTelefone = inputCleaner((req.body || {}).telefone);

  if (!Number.isInteger(idContato)) {
    return res.status(400).json({ error: "Contato inválido." });
  }

  if (!phonePattern.test(cleanTelefone)) {
    return res.status(400).json({ error: "Esse telefone não parece válido." });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO telefones (numero, idContato) VALUES (?, ?)",
      [cleanTelefone, idContato],
    );

    res.status(201).json({
      idTelefone: result.insertId,
      numero: cleanTelefone,
      idContato,
    });
  } catch (error) {
    // The UNIQUE (idContato, numero) blocks the same phone twice in the same contact
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ error: "Esse telefone já está salvo nesse contato." });
    }

    // The FOREIGN KEY fails when the contact doesn't exist (maybe it was deleted)
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(404).json({ error: "Esse contato não existe mais." });
    }

    console.error(error);
    res.status(500).json({ error: "Não consegui adicionar o telefone." });
  }
});

app.listen(PORT, () => {
  console.log(`Access on port ${PORT}`);
});
