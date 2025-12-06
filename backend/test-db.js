const { pool } = require("./db/pool");

(async () => {
  try {
    const [rows] = await pool.query("SELECT 1 + 1 AS result");
    console.log("DB OK →", rows[0].result);
  } catch (err) {
    console.error("DB ERROR →", err);
  }
})();
