const path = require("path");
const fs = require("fs");
const { formidable } = require("formidable");
const { pool } = require("../db/pool");
const { pick, isYMD, formatDateToYMDLoose } = require("../services/upload");

/**
 * ✅ CREATE ANIMAL
 * @route POST /animals
 * @access ANIMAL_ADMIN, SUPER_ADMIN
 */
exports.createAnimal = async (req, res) => {
  const uploadDir = path.join(__dirname, "../upload");
  fs.mkdirSync(uploadDir, { recursive: true });

  const form = formidable({
    multiples: false,
    uploadDir,
    keepExtensions: true,
    allowEmptyFiles: true,
    minFileSize: 0,
    maxFileSize: 50 * 1024 * 1024,
    maxTotalFileSize: 50 * 1024 * 1024,
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("Form parse error (POST /animals):", err);
      return res.status(500).json({ message: "Upload error: " + err.message });
    }

    try {
      const locations_id = pick(fields.locations_id);
      const species_id = pick(fields.species_id);
      const animals_category = pick(fields.animals_category);
      const animals_name = pick(fields.animals_name);
      const animals_title = pick(fields.animals_title);
      const animals_desciption = pick(fields.animals_desciption);

      // ⭐ แก้: ลบการเช็ค locations_id ออก (อนุญาตให้เป็น null ได้)
      if (!species_id || !animals_category || !animals_name) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      let image = "";
      if (files.image) {
        const file = Array.isArray(files.image) ? files.image[0] : files.image;
        if (file.size > 0 && file.filepath) {
          image = "uploads/" + path.basename(file.filepath);
        }
      }

      await pool.query(
        `INSERT INTO animals
         (locations_id, species_id, animals_category, animals_image, animals_name, animals_title, animals_desciption)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          locations_id || null, // ⭐ แก้: ถ้าไม่มีค่าให้เป็น null
          species_id,
          animals_category,
          image,
          animals_name,
          animals_title,
          animals_desciption,
        ]
      );

      res.status(200).json({ message: "Animal added successfully" });
    } catch (error) {
      console.error("Insert animal error:", error);
      res.status(500).json({ message: error.message });
    }
  });
};

/**
 * ✅ GET ALL ANIMALS
 * @route GET /animals
 * @query location_id (optional)
 */
exports.getAnimals = async (req, res) => {
  try {
    const { location_id } = req.query;
    let sql = `
      SELECT 
        a.animals_id, a.locations_id, a.species_id,
        a.animals_category, a.animals_image, a.animals_name,
        a.animals_title, a.animals_desciption,
        s.species_name, s.icon_path AS species_icon,
        l.locations_name, l.locations_title
      FROM animals a
      LEFT JOIN animal_species s ON s.species_id = a.species_id
      LEFT JOIN locations l ON l.locations_id = a.locations_id
    `;
    const params = [];

    if (location_id) {
      sql += " WHERE a.locations_id = ?";
      params.push(location_id);
    }

    sql += " ORDER BY a.animals_id DESC";

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("Fetch animals error:", err);
    res.status(500).json({ message: "Failed to load animals" });
  }
};

/**
 * ✅ GET ENUM CATEGORY (for dropdown)
 * @route GET /animals/categories
 */
exports.getAnimalCategories = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT COLUMN_TYPE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'animals'
        AND COLUMN_NAME = 'animals_category'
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
    console.error("ENUM fetch error (animals):", err);
    res.status(500).json({ message: "Failed to fetch animal category enum" });
  }
};

/**
 * ✅ GET ONE ANIMAL
 * @route GET /animals/:id
 */
exports.getAnimalById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        a.animals_id, a.locations_id, a.species_id,
        a.animals_category, a.animals_image, a.animals_name,
        a.animals_title, a.animals_desciption,
        s.species_name, s.icon_path AS species_icon
      FROM animals a
      LEFT JOIN animal_species s ON s.species_id = a.species_id
      WHERE a.animals_id = ?
      `,
      [id]
    );
    if (!rows.length)
      return res.status(404).json({ message: "Animal not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("Get animal by ID error:", err);
    res.status(500).json({ message: "Failed to fetch animal by ID" });
  }
};

/**
 * ✅ DELETE ANIMAL
 * @route DELETE /animals/:id
 * @access ANIMAL_ADMIN, SUPER_ADMIN
 */
exports.deleteAnimal = async (req, res) => {
  const { id } = req.params;
  try {
    // 🔹 1. ดึง path ของรูปจากฐานข้อมูลก่อน
    const [rows] = await pool.query(
      "SELECT animals_image FROM animals WHERE animals_id = ?",
      [id]
    );

    // 🔹 2. ถ้ามีรูป -> ลบไฟล์จริงใน /upload/
    if (rows.length && rows[0].animals_image) {
      const fixedPath = rows[0].animals_image
        .replace(/^uploads\//, "upload/")
        .replace(/^\/?uploads\//, "upload/");
      const filePath = path.join(__dirname, "..", fixedPath);

      fs.unlink(filePath, (err) => {
        if (err) {
          console.warn("⚠️ ไม่สามารถลบไฟล์ได้:", err.message);
        } else {
          console.log("🗑️ ลบรูป animal สำเร็จ:", filePath);
        }
      });
    }

    // 🔹 3. ลบข้อมูลในฐานข้อมูล
    await pool.query("DELETE FROM animals WHERE animals_id = ?", [id]);

    res.json({ message: "✅ Animal deleted successfully (image removed)" });
  } catch (err) {
    console.error("Delete animal error:", err);
    res.status(500).json({ message: "Failed to delete animal" });
  }
};

/**
 * ✅ UPDATE ANIMAL
 * @route PATCH /animals/:id
 * @access ANIMAL_ADMIN, SUPER_ADMIN
 */
exports.updateAnimal = (req, res) => {
  const { id } = req.params;
  const uploadDir = path.join(__dirname, "../upload");
  fs.mkdirSync(uploadDir, { recursive: true });

  const form = formidable({
    multiples: false,
    uploadDir,
    keepExtensions: true,
    allowEmptyFiles: true,
    minFileSize: 0,
    maxFileSize: 50 * 1024 * 1024,
    maxTotalFileSize: 50 * 1024 * 1024,
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("Form parsing error (PATCH /animals):", err);
      return res
        .status(500)
        .json({ error: "Form parsing error: " + err.message });
    }

    const locations_id = pick(fields.locations_id);
    const species_id = pick(fields.species_id);
    const animals_category = pick(fields.animals_category);
    const animals_name = pick(fields.animals_name);
    const animals_title = pick(fields.animals_title);
    const animals_desciption = pick(fields.animals_desciption);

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
          `UPDATE animals
           SET locations_id=?, species_id=?, animals_category=?, 
               animals_name=?, animals_title=?, animals_desciption=?, 
               animals_image=?
           WHERE animals_id=?`,
          [
            locations_id || null, // ⭐ แก้: รองรับ null
            species_id,
            animals_category,
            animals_name,
            animals_title,
            animals_desciption,
            image,
            id,
          ]
        );
      } else {
        await pool.query(
          `UPDATE animals
           SET locations_id=?, species_id=?, animals_category=?, 
               animals_name=?, animals_title=?, animals_desciption=?
           WHERE animals_id=?`,
          [
            locations_id || null, // ⭐ แก้: รองรับ null
            species_id,
            animals_category,
            animals_name,
            animals_title,
            animals_desciption,
            id,
          ]
        );
      }

      res.json({ message: "Animal updated successfully" });
    } catch (err) {
      console.error("Update animal error:", err);
      res.status(500).json({ error: "Database update failed" });
    }
  });
};

/**
 * ✅ GET SPECIES (used by dropdown)
 * @route GET /animal-species
 */
exports.getSpecies = async (req, res) => {
  const { category } = req.query;
  try {
    let sql =
      "SELECT species_id, species_name, species_category, icon_path FROM animal_species";
    const params = [];

    if (category) {
      sql += " WHERE species_category = ?";
      params.push(category);
    }
    sql += " ORDER BY species_name ASC";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error("Get species error:", err);
    res.status(500).json({ message: "Failed to fetch species" });
  }
};