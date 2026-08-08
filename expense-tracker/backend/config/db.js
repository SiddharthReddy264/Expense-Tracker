const mysql = require('mysql2/promise');
require('dotenv').config();

// Centralized MySQL connection pool. A pool (rather than single connections)
// lets concurrent API requests reuse connections efficiently.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'expense_tracker',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
