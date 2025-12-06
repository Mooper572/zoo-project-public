const path = require("path");
const fs = require("fs");
const { formidable } = require("formidable");
const { pool } = require("../db/pool");
const { pick, isYMD, formatDateToYMDLoose } = require("../services/upload");

// ✅ CREATE NEWS
exports.createNews = (req, res) => {
  const uploadDir = path.join(__dirname, "../upload");
  fs.mkdirSync(uploadDir, { recursive: true });

  const form = formidable({
    multiples: false,
    uploadDir,
    keepExtensions: true,
    allowEmptyFiles: true,
    minFileSize: 0,
    maxFileSize: 10 * 1024 * 1024,
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("Form parse error (POST /news):", err);
      return res.status(500).json({ message: "Upload error: " + err.message });
    }

    const news_category = pick(fields.news_category);
    const news_name = pick(fields.news_name);
    const news_date = formatDateToYMDLoose(pick(fields.news_date));
    const news_description = pick(fields.news_description);

    if (!news_category || !news_name || !isYMD(news_date) || !news_description) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    let image = "";
    if (files.image) {
      const file = Array.isArray(files.image) ? files.image[0] : files.image;
      if (file.size > 0 && file.filepath) {
        image = "uploads/" + path.basename(file.filepath);
      }
    }

    try {
      await pool.query(
        `INSERT INTO news (news_category, news_image, news_name, news_date, news_description)
         VALUES (?, ?, ?, ?, ?)`,
        [news_category, image, news_name, news_date, news_description]
      );
      res.status(200).json({ message: "News added successfully" });
    } catch (error) {
      console.error("Insert news error:", error);
      res.status(500).json({ message: error.message });
    }
  });
};

// ✅ GET ALL NEWS
exports.getAllNews = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        news_id, news_category, news_image, news_name,
        DATE_FORMAT(news_date, '%Y-%m-%d') AS news_date,
        news_description
      FROM news
      ORDER BY news_id DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("Fetch news error:", err);
    res.status(500).json({ message: "Failed to load news" });
  }
};

// ✅ GET ENUM CATEGORY
exports.getNewsCategories = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT COLUMN_TYPE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'news'
        AND COLUMN_NAME = 'news_category'
        AND TABLE_SCHEMA = 'zoo_database'
    `);

    if (!rows.length)
      return res.status(404).json({ message: "Column not found" });

    const matches = rows[0].COLUMN_TYPE.match(/^enum\((.*)\)$/i);
    if (!matches)
      return res.status(500).json({ message: "Invalid ENUM format" });

    const values = matches[1]
      .split(",")
      .map((v) => v.trim().replace(/^'(.*)'$/, "$1"));
    res.json(values);
  } catch (err) {
    console.error("ENUM fetch error (news):", err);
    res.status(500).json({ message: "Failed to fetch news category enum" });
  }
};

// ✅ GET ONE NEWS BY ID
exports.getNewsById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        news_id, news_category, news_image, news_name,
        DATE_FORMAT(news_date, '%Y-%m-%d') AS news_date,
        news_description
      FROM news
      WHERE news_id = ?
      `,
      [req.params.id]
    );
    if (!rows.length)
      return res.status(404).json({ message: "News not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("Get news by ID error:", err);
    res.status(500).json({ message: "Failed to fetch news by ID" });
  }
};

// ✅ UPDATE NEWS
exports.updateNews = (req, res) => {
  const uploadDir = path.join(__dirname, "../upload");
  fs.mkdirSync(uploadDir, { recursive: true });

  const form = formidable({
    multiples: false,
    uploadDir,
    keepExtensions: true,
    allowEmptyFiles: true,
    minFileSize: 0,
    maxFileSize: 10 * 1024 * 1024,
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("Form parsing error (PATCH /news):", err);
      return res
        .status(500)
        .json({ error: "Form parsing error: " + err.message });
    }

    const news_category = pick(fields.news_category);
    const news_name = pick(fields.news_name);
    const news_date = formatDateToYMDLoose(pick(fields.news_date));
    const news_description = pick(fields.news_description);

    if (!news_category || !news_name || !isYMD(news_date) || !news_description) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    let image = null;
    if (files.image) {
      const file = Array.isArray(files.image) ? files.image[0] : files.image;
      if (file.size > 0 && file.filepath) {
        image = "uploads/" + path.basename(file.filepath);
      }
    }

    try {
      if (image) {
        await pool.query(
          `UPDATE news 
           SET news_category=?, news_name=?, news_date=?, news_description=?, news_image=? 
           WHERE news_id=?`,
          [news_category, news_name, news_date, news_description, image, req.params.id]
        );
      } else {
        await pool.query(
          `UPDATE news 
           SET news_category=?, news_name=?, news_date=?, news_description=? 
           WHERE news_id=?`,
          [news_category, news_name, news_date, news_description, req.params.id]
        );
      }
      res.json({ message: "News updated successfully" });
    } catch (err) {
      console.error("Update news error:", err);
      res.status(500).json({ error: "Database update failed" });
    }
  });
};

/**
 * ✅ DELETE NEWS (ลบข้อมูลพร้อมลบไฟล์รูปใน upload)
 */
exports.deleteNews = async (req, res) => {
  const { id } = req.params;
  try {
    // 🔹 1. ดึง path ของรูปจากฐานข้อมูล
    const [rows] = await pool.query("SELECT news_image FROM news WHERE news_id = ?", [id]);

    // 🔹 2. ถ้ามีรูป -> ลบไฟล์จริงใน /upload/
    if (rows.length && rows[0].news_image) {
      const fixedPath = rows[0].news_image
        .replace(/^uploads\//, "upload/")
        .replace(/^\/?uploads\//, "upload/");
      const filePath = path.join(__dirname, "..", fixedPath);

      fs.unlink(filePath, (err) => {
        if (err) {
          console.warn("⚠️ ไม่สามารถลบไฟล์ได้:", err.message);
        } else {
          console.log("🗑️ ลบรูปข่าวสำเร็จ:", filePath);
        }
      });
    }

    // 🔹 3. ลบข้อมูลในฐานข้อมูล
    await pool.query("DELETE FROM news WHERE news_id = ?", [id]);
    res.json({ message: "✅ News deleted successfully (image removed)" });
  } catch (err) {
    console.error("Delete news error:", err);
    res.status(500).json({ message: "Failed to delete news" });
  }
};
