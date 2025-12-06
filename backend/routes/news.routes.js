const express = require("express");
const router = express.Router();

const newsController = require("../controllers/news.controller");
const checkRole = require("../middleware/checkRole");
const verifyToken = require("../middleware/verifyToken"); // ✅ เพิ่ม middleware ตรวจ token

/**
 * 🟢 Public: GET all news
 * @route GET /news
 */
router.get("/", newsController.getAllNews);

/**
 * 🟢 Public: GET news categories
 * ⚠️ ต้องอยู่ก่อน /:id เพื่อไม่ให้ route ชน
 * @route GET /news/categories
 */
router.get("/categories", newsController.getNewsCategories);

/**
 * 🟢 Public: GET one news by ID
 * @route GET /news/:id
 */
router.get("/:id", newsController.getNewsById);

/**
 * 🔒 Protected: CREATE news
 * @route POST /news
 * @access NEWS_ADMIN, SUPER_ADMIN
 */
router.post(
  "/",
  verifyToken,
  checkRole(["NEWS_ADMIN", "SUPER_ADMIN"]),
  newsController.createNews
);

/**
 * 🔒 Protected: UPDATE news
 * @route PATCH /news/:id
 * @access NEWS_ADMIN, SUPER_ADMIN
 */
router.patch(
  "/:id",
  verifyToken,
  checkRole(["NEWS_ADMIN", "SUPER_ADMIN"]),
  newsController.updateNews
);

/**
 * 🔒 Protected: DELETE news
 * @route DELETE /news/:id
 * @access NEWS_ADMIN, SUPER_ADMIN
 */
router.delete(
  "/:id",
  verifyToken,
  checkRole(["NEWS_ADMIN", "SUPER_ADMIN"]),
  newsController.deleteNews
);

module.exports = router;
