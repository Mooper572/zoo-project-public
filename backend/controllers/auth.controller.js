const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken"); // ✅ เพิ่มบรรทัดนี้
const { pool } = require("../db/pool");
const { normalizeIp, mapRole } = require("../services/upload.js");

// ✅ ดึง secret key จาก .env (ถ้าไม่มีให้ใช้ค่า fallback)
const JWT_SECRET = process.env.JWT_SECRET || "zoo_secret_2025";

/**
 * @route POST /login
 * @desc Authenticate admin and return profile info + token
 */
exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await pool.query(
      "SELECT * FROM admin WHERE username = ? LIMIT 1",
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Incorrect username" });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password.trim());
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password" });
    }

    // ✅ บันทึกข้อมูล login ล่าสุด
    const clientIp = normalizeIp(req.ip);
    await pool.query(
      `UPDATE admin 
       SET last_login_at = NOW(), 
           login_count = login_count + 1, 
           last_login_ip = ?
       WHERE admin_id = ?`,
      [clientIp, user.admin_id]
    );

    // ✅ ดึงข้อมูลอัปเดตล่าสุด
    const [updatedRows] = await pool.query(
      `SELECT admin_id, username, firstname, lastname, gender, role, 
              last_login_at, login_count, last_login_ip 
       FROM admin 
       WHERE admin_id = ?`,
      [user.admin_id]
    );
    const updated = updatedRows[0];

    // ✅ แปลง role ให้อยู่ในรูปมาตรฐาน
    const role = mapRole(updated.role);

    // ✅ สร้าง JWT Token
    const token = jwt.sign(
      {
        id: updated.admin_id,
        username: updated.username,
        role,
      },
      JWT_SECRET,
      { expiresIn: "7d" } // token หมดอายุใน 7 วัน
    );

    // ✅ ส่งกลับ token + profile
    res.json({
      message: "Login successful",
      token, // ✅ ส่ง token กลับให้ frontend
      admin: {
        admin_id: updated.admin_id,
        username: updated.username,
        firstname: updated.firstname,
        lastname: updated.lastname,
        gender: updated.gender,
        role,
        last_login_at: updated.last_login_at,
        login_count: updated.login_count,
        last_login_ip: updated.last_login_ip,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
