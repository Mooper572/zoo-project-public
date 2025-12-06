// backend/middleware/verifyToken.js
const jwt = require("jsonwebtoken");

// 🔑 ใช้ secret key จาก .env (หรือใช้ default ถ้ายังไม่มี)
const JWT_SECRET = process.env.JWT_SECRET || "zoo_secret_2025";

/**
 * ✅ Middleware ตรวจสอบ JWT Token
 * ไม่มี token → 401
 * token ผิด/หมดอายุ → 401
 * ถูกต้อง → req.user ถูกเติมข้อมูล
 */
function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader?.split(" ")[1] || null; // Format: Bearer <token>

    // ❌ ห้ามให้ผ่านถ้าไม่มี token
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    // ✅ ตรวจ token
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    req.role = decoded.role || null;

    next();
  } catch (err) {
    console.warn("verifyToken error:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = verifyToken;
