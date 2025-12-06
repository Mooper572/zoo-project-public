const { pool } = require("../db/pool");

/** =========================
 * CREATE FEEDBACK
 * ========================= */
exports.createFeedback = async (req, res) => {
  try {
    let { rating, fullname, email, message } = req.body;

    fullname = fullname?.trim();
    email = email?.trim();
    message = message?.trim() || "";

    if (!rating || !fullname || !email) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const ratingNum = Number(rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a number between 1 and 5",
      });
    }

    const sql = `
      INSERT INTO feedback (rating, fullname, email, message)
      VALUES (?, ?, ?, ?)
    `;

    await pool.query(sql, [
      ratingNum,
      fullname,
      email,
      message
    ]);

    return res.json({
      success: true,
      message: "Feedback submitted successfully",
    });

  } catch (err) {
    console.error("🔥 FEEDBACK ERROR:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


/** =========================
 * GET ALL FEEDBACK (✨ เพิ่มใหม่)
 * ========================= */
exports.getAllFeedback = async (req, res) => {
  try {
    const sql = `
      SELECT feedback_id, rating, fullname, email, message, created_at
      FROM feedback
      ORDER BY created_at DESC
    `;

    const [rows] = await pool.query(sql);

    return res.json({
      success: true,
      data: rows
    });

  } catch (err) {
    console.error("🔥 GET FEEDBACK ERROR:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
