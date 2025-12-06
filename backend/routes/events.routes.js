const express = require("express");
const router = express.Router();
const eventsController = require("../controllers/events.controller");
const checkRole = require("../middleware/checkRole");
const verifyToken = require("../middleware/verifyToken");

/**
 * ✅ GET ALL EVENTS
 * @route GET /api/events
 * (ไม่ต้องจำกัด role เพราะให้ดูได้ทุกคน)
 */
router.get("/", eventsController.getEvents);

/**
 * ✅ GET EVENT BY ID
 * @route GET /api/events/:id
 */
router.get("/:id", eventsController.getEventById);

/**
 * ✅ CREATE EVENT
 * @route POST /api/events
 * @access SUPER_ADMIN, EVENT_ADMIN
 */
router.post(
  "/",
  verifyToken, // ✅ ตรวจ token ก่อน
  checkRole(["SUPER_ADMIN", "EVENT_ADMIN"]),
  eventsController.createEvent
);

/**
 * ✅ UPDATE EVENT
 * @route PATCH /api/events/:id
 * @access SUPER_ADMIN, EVENT_ADMIN
 */
router.patch(
  "/:id",
  verifyToken,
  checkRole(["SUPER_ADMIN", "EVENT_ADMIN"]),
  eventsController.updateEvent
);

/**
 * ✅ DELETE EVENT
 * @route DELETE /api/events/:id
 * @access SUPER_ADMIN, EVENT_ADMIN
 */
router.delete(
  "/:id",
  verifyToken,
  checkRole(["SUPER_ADMIN", "EVENT_ADMIN"]),
  eventsController.deleteEvent
);

module.exports = router;
