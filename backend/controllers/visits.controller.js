const { pool } = require("../db/pool");

// บันทึกการเข้าเว็บ
exports.recordVisit = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);

    // เช็กว่ามีของวันนี้หรือยัง
    const [rows] = await pool.query(
      "SELECT * FROM visits WHERE date = ?",
      [today]
    );

    if (rows.length === 0) {
      // ยังไม่มี → สร้างใหม่
      await pool.query(
        "INSERT INTO visits (date, count) VALUES (?, 1)",
        [today]
      );
    } else {
      // มีแล้ว → นับเพิ่ม 1
      await pool.query(
        "UPDATE visits SET count = count + 1 WHERE date = ?",
        [today]
      );
    }

    res.json({ message: "Visit recorded" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error recording visit" });
  }
};

// ดึงจำนวนวันนี้ + ทั้งหมด
exports.getVisitStats = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);

    const [[todayRow]] = await pool.query(
      "SELECT count FROM visits WHERE date = ?",
      [today]
    );

    const [[totalRow]] = await pool.query(
      "SELECT SUM(count) AS total FROM visits"
    );

    res.json({
      today: todayRow ? todayRow.count : 0,
      total: totalRow.total || 0,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching stats" });
  }
};
