const express = require("express");
const router = express.Router();
const feedbackController = require("../controllers/feedback.controller");

// POST
router.post("/", feedbackController.createFeedback);

// GET
router.get("/", feedbackController.getAllFeedback);

module.exports = router;
