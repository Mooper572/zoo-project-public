const mysql = require("mysql2/promise");
require("dotenv").config(); // โหลดค่าจาก .env

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  dateStrings: true,      // ป้องกัน timezone mismatch
  connectionLimit: 10,    // จำนวน connection สูงสุด
});

module.exports = { pool };
