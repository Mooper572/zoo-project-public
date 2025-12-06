const express = require("express");
const router = express.Router();
const visitCtrl = require("../controllers/visits.controller");

// POST /api/visits/record - บันทึกการเข้าเว็บ
router.post("/record", visitCtrl.recordVisit);

// GET /api/visits/stats - ดึงสถิติ (วันนี้ + ทั้งหมด)
router.get("/stats", visitCtrl.getVisitStats);

module.exports = router;