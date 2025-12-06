/**
 * ✅ Middleware: ตรวจสอบสิทธิ์การเข้าถึง API
 * เช่น checkRole(["SUPER_ADMIN", "EVENT_ADMIN"])
 */

const { mapRole } = require("./auth");

module.exports = function checkRole(allowedRoles = []) {
  return (req, res, next) => {
    try {
      // ============================
      // 1) ดึง role จาก JWT decode (ปลอดภัยสุด)
      // ============================
      let role = req.role;

      // ============================
      // 2) ถ้าไม่มี → fallback ไปใช้ header (รองรับของเดิม)
      // ============================
      if (!role) {
        role = req.headers["x-role"] || req.headers["role"] || "";
      }

      if (!role) {
        return res.status(403).json({ message: "Missing role" });
      }

      // ============================
      // 3) Normalize
      // ============================
      const normalizedRole = mapRole(role).toUpperCase();

      // ============================
      // 4) ตรวจสิทธิ์
      // ============================
      const ok = allowedRoles
        .map(r => r.toUpperCase())
        .includes(normalizedRole);

      if (!ok) {
        console.warn(`🚫 Access denied for role: ${normalizedRole}`);
        return res.status(403).json({
          message: `Access denied for this role (${normalizedRole})`,
        });
      }

      // ============================
      // 5) ผ่าน
      // ============================
      next();

    } catch (err) {
      console.error("checkRole error:", err);
      res.status(500).json({ message: "Role check failed" });
    }
  };
};
