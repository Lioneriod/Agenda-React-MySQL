// Connection pool with MySQL, the info comes from the .env file
const mysql = require("mysql2/promise");

const host = process.env.DB_HOST || "localhost";

// MySQL 8.4 logs in with caching_sha2_password, and on the first login without TLS
// it needs to send its RSA public key. mysql2 blocks that by default, because someone
// in the middle of the network could swap the key. When the database is on this same
// computer there's no network in the middle, so we allow it only in that case.
// For a database on another server, connect with TLS (the ssl option) instead
const isLocalDatabase = ["localhost", "127.0.0.1", "::1"].includes(host);

const pool = mysql.createPool({
  host,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "agendaContatos",
  allowPublicKeyRetrieval: isLocalDatabase,
});

module.exports = pool;
