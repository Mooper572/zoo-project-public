// backend/middleware/auth.js
const jwt = require("jsonwebtoken");

// 🔑 ใช้ secret key จาก .env (หรือ default ถ้ายังไม่มี)
const JWT_SECRET = process.env.JWT_SECRET || "my_zoo_secret_2025";

/* ===================== 🧩 Utility ===================== */
function normalizeIp(ip) {
  if (ip === "::1") return "127.0.0.1";
  if (typeof ip === "string" && ip.startsWith("::ffff:")) {
    return ip.replace("::ffff:", "");
  }
  return ip;
}

function mapRole(role) {
  const roleMap = {
    Super: "SUPER_ADMIN",
    Event: "EVENT_ADMIN",
    Location: "LOCATION_ADMIN",
    News: "NEWS_ADMIN",
    Animal: "ANIMAL_ADMIN",
  };
  return roleMap[role] || role;
}

/* ===================== 🔐 VERIFY TOKEN ===================== */
function verifyToken(req, res, next) {
  try {
    // ตรวจ JWT จาก header หรือ cookie
    const token =
      req.headers.authorization?.split(" ")[1] ||
      req.cookies?.token ||
      null;

    // ❌ ห้ามผ่านถ้าไม่มี token (ปิด dev mode)
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    // ตรวจ token
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded;
    req.role = decoded.role || null;

    next();
  } catch (err) {
    console.warn("JWT verification failed:", err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

/* ===================== 🧱 ROLE CHECKER ===================== */
function checkRole(...allowedRoles) {
  return (req, res, next) => {
    const roleHeader = req.headers["x-role"];

    if (!roleHeader) {
      return res.status(403).json({ message: "Missing role in request" });
    }

    const normalizedRole = mapRole(roleHeader).toUpperCase();

    const ok = allowedRoles.map(r => r.toUpperCase()).includes(normalizedRole);
    if (!ok) {
      return res.status(403).json({
        message: `Access denied for role: ${normalizedRole}`,
      });
    }

    next();
  };
}

module.exports = { normalizeIp, mapRole, checkRole, verifyToken };
