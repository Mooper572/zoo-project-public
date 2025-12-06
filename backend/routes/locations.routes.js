// backend/routes/locations.routes.js
const express = require("express");
const router = express.Router();

const locationsController = require("../controllers/locations.controller");
const checkRole = require("../middleware/checkRole");
const verifyToken = require("../middleware/verifyToken"); // ✅ เพิ่ม

/**
 * 🟢 Public: GET all locations
 * @route GET /locations
 */
router.get("/", locationsController.getLocations);

/**
 * 🟢 Public: GET category icons
 * ⚠️ ต้องอยู่ "ก่อน" เส้นทางที่มี :id เสมอ
 * @route GET /locations/categories/icons
 */
router.get("/categories/icons", locationsController.getCategoryIcons);

/**
 * 🟢 Public: GET location details (events + animals)
 * ⚠️ ควรอยู่ก่อน /:id เช่นกัน เพื่อไม่ให้ชนกัน
 * @route GET /locations/:id/details
 */
router.get("/:id/details", locationsController.getLocationDetails);

/**
 * 🔒 Protected: CREATE location
 * @route POST /locations
 * @access LOCATION_ADMIN, SUPER_ADMIN
 */
router.post(
  "/",
  verifyToken,                                  // ✅ ต้อง login
  checkRole(["LOCATION_ADMIN", "SUPER_ADMIN"]), // ✅ ต้องมีสิทธิ์
  locationsController.createLocation
);

/**
 * 🟢 Public: GET one location by id
 * @route GET /locations/:id
 */
router.get("/:id", locationsController.getLocationById);

/**
 * 🔒 Protected: UPDATE location
 * @route PATCH /locations/:id
 * @access LOCATION_ADMIN, SUPER_ADMIN
 */
router.patch(
  "/:id",
  verifyToken,
  checkRole(["LOCATION_ADMIN", "SUPER_ADMIN"]),
  locationsController.updateLocation
);

/**
 * 🔒 Protected: TOGGLE availability
 * @route PATCH /locations/:id/availability
 * @access LOCATION_ADMIN, SUPER_ADMIN
 */
router.patch(
  "/:id/availability",
  verifyToken,
  checkRole(["LOCATION_ADMIN", "SUPER_ADMIN"]),
  locationsController.toggleAvailability
);

/**
 * 🔒 Protected: DELETE location
 * @route DELETE /locations/:id
 * @access LOCATION_ADMIN, SUPER_ADMIN
 */
router.delete(
  "/:id",
  verifyToken,
  checkRole(["LOCATION_ADMIN", "SUPER_ADMIN"]),
  locationsController.deleteLocation
);

module.exports = router;
