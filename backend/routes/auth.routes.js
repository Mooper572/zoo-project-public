const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const verifyToken = require("../middleware/verifyToken");

/**
 * ✅ LOGIN (Admin)
 * @route POST /api/auth
 * @desc ใช้เข้าสู่ระบบและรับ JWT token
 */
router.post("/", authController.login);

/**
 * ✅ LOGOUT (optional)
 * @route POST /api/auth/logout
 * @desc ใช้ลบ token ฝั่ง client (เช่น ลบ cookie)
 */
router.post("/logout", (req, res) => {
  res.clearCookie("token"); // เผื่อกรณีใช้ cookie
  res.json({ message: "Logged out successfully" });
});

/**
 * ✅ VERIFY TOKEN (optional debug route)
 * @route GET /api/auth/verify
 * @desc ตรวจสอบ token ว่ายังใช้ได้อยู่ไหม
 */
router.get("/verify", verifyToken, (req, res) => {
  if (!req.user) {
    return res.status(401).json({ valid: false });
  }
  res.json({ valid: true, user: req.user });
});

module.exports = router;
