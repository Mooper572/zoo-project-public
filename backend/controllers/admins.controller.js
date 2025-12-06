const bcrypt = require("bcrypt");
const { pool } = require("../db/pool");

// ✅ ดึงผู้ดูแลทั้งหมด (SUPER_ADMIN เท่านั้น)
exports.getAllAdmins = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        admin_id, username, firstname, lastname, email, phone_number,
        role, gender, last_login_at, login_count, last_login_ip, created_at
      FROM admin
      ORDER BY GREATEST(
        IFNULL(UNIX_TIMESTAMP(last_login_at), 0),
        IFNULL(UNIX_TIMESTAMP(created_at), 0),
        admin_id
      ) DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("Fetch admins error:", err);
    res.status(500).json({ message: "Failed to load admins" });
  }
};

// ✅ ดึงผู้ดูแลตาม ID
exports.getAdminById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT admin_id, username, firstname, lastname, email, phone_number,
              role, gender, last_login_at, login_count, last_login_ip
       FROM admin
       WHERE admin_id = ?`,
      [req.params.id]
    );

    if (!rows.length)
      return res.status(404).json({ message: "Admin not found" });

    res.json(rows[0]);
  } catch (err) {
    console.error("Get admin by ID error:", err);
    res.status(500).json({ message: "Failed to fetch admin by ID" });
  }
};

// ✅ สร้างผู้ดูแลใหม่
exports.createAdmin = async (req, res) => {
  const {
    firstname,
    lastname,
    email,
    phone_number,
    role,
    gender,
    username,
    password,
  } = req.body;

  try {
    if (!firstname || !lastname || !email || !username || !password || !role) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // ตรวจซ้ำ username / email
    const [u] = await pool.query(
      "SELECT admin_id FROM admin WHERE username = ? LIMIT 1",
      [username]
    );
    if (u.length) return res.status(409).json({ message: "Username already exists" });

    const [e] = await pool.query(
      "SELECT admin_id FROM admin WHERE email = ? LIMIT 1",
      [email]
    );
    if (e.length) return res.status(409).json({ message: "Email already exists" });

    // เข้ารหัส password
    const hashed = await bcrypt.hash(password, 10);

    // insert admin ใหม่
    const [result] = await pool.query(
      `INSERT INTO admin 
       (firstname, lastname, email, phone_number, role, gender, username, password, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [firstname, lastname, email, phone_number, role, gender, username, hashed]
    );

    res.status(201).json({
      message: "Admin created successfully",
      admin_id: result.insertId,
    });
  } catch (err) {
    if (err && err.code === "ER_DUP_ENTRY") {
      const msg = String(err.message || "").toLowerCase();
      if (msg.includes("username"))
        return res.status(409).json({ message: "Username already exists" });
      if (msg.includes("email"))
        return res.status(409).json({ message: "Email already exists" });
    }
    console.error("Create admin error:", err);
    res.status(500).json({ message: "Failed to create admin" });
  }
};

// ✅ แก้ไขข้อมูลผู้ดูแล
exports.updateAdmin = async (req, res) => {
  const id = req.params.id;
  const {
    firstname,
    lastname,
    email,
    phone_number,
    role,
    gender,
    username,
    password,
  } = req.body;

  try {
    // ตรวจซ้ำ username / email
    if (username) {
      const [u] = await pool.query(
        "SELECT admin_id FROM admin WHERE username = ? AND admin_id <> ? LIMIT 1",
        [username, id]
      );
      if (u.length)
        return res.status(409).json({ message: "Username already exists" });
    }

    if (email) {
      const [e] = await pool.query(
        "SELECT admin_id FROM admin WHERE email = ? AND admin_id <> ? LIMIT 1",
        [email, id]
      );
      if (e.length)
        return res.status(409).json({ message: "Email already exists" });
    }

    // เตรียม fields สำหรับอัปเดต
    const sets = [];
    const params = [];

    if (firstname !== undefined) { sets.push("firstname=?"); params.push(firstname); }
    if (lastname !== undefined) { sets.push("lastname=?"); params.push(lastname); }
    if (email !== undefined) { sets.push("email=?"); params.push(email); }
    if (phone_number !== undefined) { sets.push("phone_number=?"); params.push(phone_number); }
    if (role !== undefined) { sets.push("role=?"); params.push(role); }
    if (gender !== undefined) { sets.push("gender=?"); params.push(gender); }
    if (username !== undefined) { sets.push("username=?"); params.push(username); }

    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      sets.push("password=?");
      params.push(hashed);
    }

    if (!sets.length)
      return res.status(400).json({ message: "No fields to update" });

    const sql = `UPDATE admin SET ${sets.join(", ")} WHERE admin_id=?`;
    params.push(id);

    await pool.query(sql, params);
    res.json({ message: "Admin updated successfully" });
  } catch (err) {
    if (err && err.code === "ER_DUP_ENTRY") {
      const msg = String(err.message || "").toLowerCase();
      if (msg.includes("username"))
        return res.status(409).json({ message: "Username already exists" });
      if (msg.includes("email"))
        return res.status(409).json({ message: "Email already exists" });
    }
    console.error("Update admin error:", err);
    res.status(500).json({ message: "Failed to update admin" });
  }
};

// ✅ ลบผู้ดูแล
exports.deleteAdmin = async (req, res) => {
  try {
    await pool.query("DELETE FROM admin WHERE admin_id = ?", [req.params.id]);
    res.json({ message: "Admin deleted successfully" });
  } catch (err) {
    console.error("Delete admin error:", err);
    res.status(500).json({ message: "Failed to delete admin" });
  }
};
