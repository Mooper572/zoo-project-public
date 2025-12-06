const express = require("express");
const router = express.Router();
const adminsController = require("../controllers/admins.controller");
const checkRole = require("../middleware/checkRole");
const verifyToken = require("../middleware/verifyToken");

/**
 * ✅ GET ALL ADMINS
 * @route GET /admins
 * @access SUPER_ADMIN only
 */
router.get(
  "/",
  verifyToken, // ✅ ตรวจ JWT ก่อน
  checkRole(["SUPER_ADMIN"]),
  adminsController.getAllAdmins
);

/**
 * ✅ GET ONE ADMIN BY ID
 * @route GET /admins/:id
 * (SUPER_ADMIN เท่านั้น)
 */
router.get(
  "/:id",
  verifyToken,
  checkRole(["SUPER_ADMIN"]),
  adminsController.getAdminById
);

/**
 * ✅ CREATE ADMIN
 * @route POST /admins
 * @access SUPER_ADMIN only
 */
router.post(
  "/",
  verifyToken,
  checkRole(["SUPER_ADMIN"]),
  adminsController.createAdmin
);

/**
 * ✅ UPDATE ADMIN
 * @route PATCH /admins/:id
 * @access SUPER_ADMIN only
 */
router.patch(
  "/:id",
  verifyToken,
  checkRole(["SUPER_ADMIN"]),
  adminsController.updateAdmin
);

/**
 * ✅ DELETE ADMIN
 * @route DELETE /admins/:id
 * @access SUPER_ADMIN only
 */
router.delete(
  "/:id",
  verifyToken,
  checkRole(["SUPER_ADMIN"]),
  adminsController.deleteAdmin
);

module.exports = router;
