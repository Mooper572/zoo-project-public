const express = require("express");
const router = express.Router();
const animalsController = require("../controllers/animals.controller");
const checkRole = require("../middleware/checkRole");
const verifyToken = require("../middleware/verifyToken");

/**
 * ✅ CREATE ANIMAL
 * @route POST /animals
 * @access ANIMAL_ADMIN, SUPER_ADMIN
 */
router.post(
  "/",
  verifyToken, // ✅ ตรวจ token ก่อน
  checkRole(["ANIMAL_ADMIN", "SUPER_ADMIN"]),
  animalsController.createAnimal
);

/**
 * ✅ GET ALL ANIMALS
 * @route GET /animals
 * (Public - ใครก็เข้าดูได้)
 */
router.get("/", animalsController.getAnimals);

/**
 * ✅ GET ENUM CATEGORY
 * @route GET /animals/categories
 * (Public)
 */
router.get("/categories", animalsController.getAnimalCategories);

/**
 * ✅ GET ONE ANIMAL
 * @route GET /animals/:id
 * (Public)
 */
router.get("/:id", animalsController.getAnimalById);

/**
 * ✅ UPDATE ANIMAL
 * @route PATCH /animals/:id
 * @access ANIMAL_ADMIN, SUPER_ADMIN
 */
router.patch(
  "/:id",
  verifyToken,
  checkRole(["ANIMAL_ADMIN", "SUPER_ADMIN"]),
  animalsController.updateAnimal
);

/**
 * ✅ DELETE ANIMAL
 * @route DELETE /animals/:id
 * @access ANIMAL_ADMIN, SUPER_ADMIN
 */
router.delete(
  "/:id",
  verifyToken,
  checkRole(["ANIMAL_ADMIN", "SUPER_ADMIN"]),
  animalsController.deleteAnimal
);

/**
 * ✅ GET SPECIES
 * @route GET /animals/species/all
 * (Public)
 */
router.get("/species/all", animalsController.getSpecies);

module.exports = router;
