/**
 * 🧹 cleanupUploads.js
 * สคริปต์นี้จะลบไฟล์ใน /upload ที่ไม่ได้อ้างถึงในฐานข้อมูล 
 * cd backend
 * node tools/cleanupUploads.js
 */

const fs = require("fs");
const path = require("path");
const { pool } = require("../db/pool");

(async () => {
  try {
    const uploadDir = path.join(__dirname, "../upload");

    if (!fs.existsSync(uploadDir)) {
      console.log("⚠️ ไม่มีโฟลเดอร์ upload — ไม่ต้องลบอะไร");
      process.exit(0);
    }

    const files = fs.readdirSync(uploadDir);
    console.log(`🧾 พบไฟล์ทั้งหมด ${files.length} ไฟล์ใน /upload`);

    // 🔹 ดึง path จากทุกตารางที่มีรูป
    const [news] = await pool.query("SELECT news_image AS img FROM news");
    const [events] = await pool.query("SELECT events_image AS img FROM events");
    const [animals] = await pool.query("SELECT animals_image AS img FROM animals");
    const [locations] = await pool.query("SELECT locations_image AS img FROM locations");

    const allPaths = [...news, ...events, ...animals, ...locations]
      .map((r) => r.img?.split("/").pop()) // ตัดให้เหลือชื่อไฟล์ เช่น 'abc123.jpg'
      .filter(Boolean);

    console.log(`📸 มีรูปที่ยังถูกอ้างถึงใน DB ทั้งหมด ${allPaths.length} ไฟล์`);

    let deletedCount = 0;
    for (const file of files) {
      if (!allPaths.includes(file)) {
        const filePath = path.join(uploadDir, file);
        try {
          fs.unlinkSync(filePath);
          console.log("🗑️ ลบไฟล์เก่าที่ไม่ใช้งาน:", file);
          deletedCount++;
        } catch (err) {
          console.warn("⚠️ ลบไฟล์ไม่สำเร็จ:", file, "-", err.message);
        }
      }
    }

    console.log(`✅ เสร็จสิ้น! ลบไฟล์ที่ไม่เกี่ยวข้องไปทั้งหมด ${deletedCount} ไฟล์`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Cleanup error:", err);
    process.exit(1);
  }
})();
