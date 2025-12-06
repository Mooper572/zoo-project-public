const path = require("path");
const fs = require("fs");
const { formidable } = require("formidable");
const { pool } = require("../db/pool");
const { pick } = require("../services/upload");

/**
 * ✅ CREATE LOCATION
 * @route POST /locations
 * @access LOCATION_ADMIN, SUPER_ADMIN
 */
exports.createLocation = async (req, res) => {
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
      console.error("Form parse error (POST /locations):", err);
      return res.status(500).json({ message: "Upload error: " + err.message });
    }

    try {
      const category_id = pick(fields.category_id)
        ? parseInt(pick(fields.category_id))
        : null;
      const locations_name = pick(fields.locations_name)?.trim();
      const locations_title = pick(fields.locations_title)?.trim();
      const coordinates_lat = parseFloat(pick(fields.coordinates_lat));
      const coordinates_long = parseFloat(pick(fields.coordinates_long));
      const species_id = pick(fields.species_id)
        ? parseInt(pick(fields.species_id))
        : null;

      let is_available = pick(fields.is_available);
      is_available =
        is_available === undefined || is_available === null
          ? 1
          : Number(is_available)
          ? 1
          : 0;

      if (
        !category_id ||
        !locations_name ||
        !locations_title ||
        Number.isNaN(coordinates_lat) ||
        Number.isNaN(coordinates_long)
      ) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      let image = "";
      const fileAny = files.image || files.locations_image;
      if (fileAny) {
        const file = Array.isArray(fileAny) ? fileAny[0] : fileAny;
        if (file.size > 0 && file.filepath) {
          image = "uploads/" + path.basename(file.filepath);
        }
      }

      await pool.query(
        `INSERT INTO locations
         (category_id, locations_image, locations_name, locations_title,
          coordinates_lat, coordinates_long, species_id, is_available)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          category_id,
          image,
          locations_name,
          locations_title,
          Number(coordinates_lat.toFixed(6)),
          Number(coordinates_long.toFixed(6)),
          species_id || null,
          is_available,
        ]
      );

      res.status(200).json({ message: "Location added successfully" });
    } catch (error) {
      console.error("Insert location error:", error);
      res.status(500).json({ message: error.message });
    }
  });
};

/**
 * ✅ GET ALL LOCATIONS
 * @route GET /locations
 */
exports.getLocations = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        l.locations_id, 
        l.category_id, 
        c.category_name, 
        c.icon_path AS category_icon,
        l.locations_image, 
        l.locations_name, 
        l.locations_title, 
        l.coordinates_lat, 
        l.coordinates_long, 
        l.species_id, 
        s.species_name, 
        s.icon_path AS species_icon,
        l.is_available
      FROM locations l
      LEFT JOIN category_icons c ON l.category_id = c.category_id
      LEFT JOIN animal_species s ON l.species_id = s.species_id
      ORDER BY l.locations_id DESC
    `);

    // ✅ ปรับ path ให้ถูก (ลบ / ด้านหน้า ป้องกัน //icon_animal/... )
    const fixed = rows.map((r) => ({
      ...r,
      category_icon: r.category_icon ? r.category_icon.replace(/^\/+/, "") : null,
      species_icon: r.species_icon ? r.species_icon.replace(/^\/+/, "") : null,
      locations_image: r.locations_image ? r.locations_image.replace(/^\/+/, "") : null,
    }));

    res.json(fixed);
  } catch (err) {
    console.error("Get locations error:", err);
    res.status(500).json({ message: "Failed to fetch locations" });
  }
};

/**
 * ✅ GET ONE LOCATION
 * @route GET /locations/:id
 */
exports.getLocationById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT 
        l.locations_id, l.category_id, c.category_name, c.icon_path,
        l.locations_image, l.locations_name, l.locations_title,
        l.coordinates_lat, l.coordinates_long, l.species_id,
        l.is_available
      FROM locations l
      LEFT JOIN category_icons c ON l.category_id = c.category_id
      WHERE l.locations_id = ?
    `,
      [req.params.id]
    );
    if (!rows.length)
      return res.status(404).json({ message: "Location not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("Get location by ID error:", err);
    res.status(500).json({ message: "Failed to fetch location by ID" });
  }
};

/**
 * ✅ UPDATE LOCATION
 * @route PATCH /locations/:id
 * @access LOCATION_ADMIN, SUPER_ADMIN
 */
exports.updateLocation = async (req, res) => {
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
      console.error("Form parsing error (PATCH /locations):", err);
      return res
        .status(500)
        .json({ error: "Form parsing error: " + err.message });
    }

    const id = req.params.id;
    const category_id = pick(fields.category_id);
    const locations_name = pick(fields.locations_name);
    const locations_title = pick(fields.locations_title);
    const coordinates_lat = pick(fields.coordinates_lat);
    const coordinates_long = pick(fields.coordinates_long);
    const species_id = pick(fields.species_id);
    const is_available =
      fields.is_available !== undefined
        ? Number(pick(fields.is_available))
          ? 1
          : 0
        : undefined;

    let image = null;
    const fileAny = files.image || files.locations_image;
    if (fileAny) {
      const file = Array.isArray(fileAny) ? fileAny[0] : fileAny;
      if (file.size > 0 && file.filepath) {
        image = "uploads/" + path.basename(file.filepath);
      }
    }

    try {
      const sets = [];
      const params = [];

      if (category_id != null) {
        sets.push("category_id=?");
        params.push(category_id);
      }
      if (locations_name != null) {
        sets.push("locations_name=?");
        params.push(locations_name);
      }
      if (locations_title != null) {
        sets.push("locations_title=?");
        params.push(locations_title);
      }
      if (coordinates_lat != null) {
        sets.push("coordinates_lat=?");
        params.push(Number(parseFloat(coordinates_lat).toFixed(6)));
      }
      if (coordinates_long != null) {
        sets.push("coordinates_long=?");
        params.push(Number(parseFloat(coordinates_long).toFixed(6)));
      }
      if (species_id != null) {
        sets.push("species_id=?");
        params.push(species_id || null);
      }
      if (image) {
        sets.push("locations_image=?");
        params.push(image);
      }
      if (is_available !== undefined) {
        sets.push("is_available=?");
        params.push(is_available);
      }

      if (!sets.length)
        return res.status(400).json({ error: "No fields to update" });

      const sql = `UPDATE locations SET ${sets.join(
        ", "
      )} WHERE locations_id=?`;
      params.push(id);

      await pool.query(sql, params);
      res.json({ message: "Location updated successfully" });
    } catch (err) {
      console.error("Update location error:", err);
      res.status(500).json({ error: "Database update failed" });
    }
  });
};

/**
 * ✅ TOGGLE AVAILABILITY
 * @route PATCH /locations/:id/availability
 */
exports.toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    let { is_available } = req.body;

    if (is_available === undefined || is_available === null) {
      return res.status(400).json({ message: "Missing is_available" });
    }
    is_available = Number(is_available) ? 1 : 0;

    const [r] = await pool.query(
      "UPDATE locations SET is_available=? WHERE locations_id=?",
      [is_available, id]
    );
    if (r.affectedRows === 0) {
      return res.status(404).json({ message: "Location not found" });
    }
    res.json({ message: "Availability updated", is_available });
  } catch (err) {
    console.error("Update availability error:", err);
    res.status(500).json({ message: "Failed to update availability" });
  }
};

/**
 * ✅ DELETE LOCATION
 * @route DELETE /locations/:id
 * @access LOCATION_ADMIN, SUPER_ADMIN
 * 
 * ⭐ แก้ไข: อนุญาตให้ลบ Location แม้มี Animal/Event
 * - ตั้ง animals.locations_id = NULL
 * - ตั้ง events.locations_id = NULL
 * - จากนั้นค่อยลบ Location
 */
exports.deleteLocation = async (req, res) => {
  const { id } = req.params;
  
  try {
    // 🔹 1. ดึง path ของรูปจากฐานข้อมูลก่อน
    const [rows] = await pool.query(
      "SELECT locations_image FROM locations WHERE locations_id = ?",
      [id]
    );

    // ⭐ 2. ตั้ง locations_id = NULL สำหรับ Animals ที่อยู่ใน Location นี้
    await pool.query(
      "UPDATE animals SET locations_id = NULL WHERE locations_id = ?",
      [id]
    );

    // ⭐ 3. ตั้ง locations_id = NULL สำหรับ Events ที่อยู่ใน Location นี้
    await pool.query(
      "UPDATE events SET locations_id = NULL WHERE locations_id = ?",
      [id]
    );

    // 🔹 4. ถ้ามีรูป -> ลบไฟล์จริงใน /upload/
    if (rows.length && rows[0].locations_image) {
      const fixedPath = rows[0].locations_image
        .replace(/^uploads\//, "upload/")
        .replace(/^\/?uploads\//, "upload/");
      const filePath = path.join(__dirname, "..", fixedPath);

      fs.unlink(filePath, (err) => {
        if (err) {
          console.warn("⚠️ ไม่สามารถลบไฟล์ได้:", err.message);
        } else {
          console.log("🗑️ ลบรูป location สำเร็จ:", filePath);
        }
      });
    }

    // 🔹 5. ลบข้อมูล Location ในตาราง
    await pool.query("DELETE FROM locations WHERE locations_id = ?", [id]);

    res.json({ 
      message: "✅ Location deleted successfully (Animals & Events moved to 'No Cage yet')" 
    });
  } catch (err) {
    console.error("Delete location error:", err);
    res.status(500).json({ message: "Failed to delete location" });
  }
};

/**
 * ✅ GET CATEGORY ICONS
 * @route GET /locations/categories/icons
 */
exports.getCategoryIcons = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT category_id, category_name, icon_path
      FROM category_icons
      ORDER BY category_name ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error("Fetch categories error:", err);
    res.status(500).json({ message: "Failed to fetch categories" });
  }
};

/**
 * ✅ GET LOCATION DETAILS (Events + Animals) พร้อม time_slots
 * @route GET /api/locations/:id/details
 */
exports.getLocationDetails = async (req, res) => {
  const { id } = req.params;
  try {
    const [locRows] = await pool.query(
      `SELECT 
         l.locations_id, l.category_id, l.locations_name, l.locations_title,
         l.coordinates_lat, l.coordinates_long, l.is_available,
         c.category_name, c.icon_path
       FROM locations l
       LEFT JOIN category_icons c ON l.category_id = c.category_id
       WHERE l.locations_id = ?`,
      [id]
    );

    if (!locRows.length)
      return res.status(404).json({ message: "Location not found" });

    // ✅ Events พร้อมชื่อ location + เวลา
    const [events] = await pool.query(
      `SELECT 
         e.events_id,
         e.events_name,
         e.events_title,
         e.events_image,
         DATE_FORMAT(e.events_date_start, '%Y-%m-%d') AS events_date_start,
         DATE_FORMAT(e.events_date_end, '%Y-%m-%d') AS events_date_end,
         TIME_FORMAT(e.events_time_start, '%H:%i') AS events_time_start,
         TIME_FORMAT(e.events_time_end, '%H:%i') AS events_time_end,
         e.events_description,
         e.locations_id,
         l.locations_name
       FROM events e
       LEFT JOIN locations l ON e.locations_id = l.locations_id
       WHERE e.locations_id = ?`,
      [id]
    );

    // ⭐ สำหรับแต่ละ Event ดึง time_slots
    for (const event of events) {
      const [slots] = await pool.query(
        `SELECT time_start, time_end 
         FROM event_time_slots 
         WHERE events_id = ? 
         ORDER BY time_start`,
        [event.events_id]
      );

      // ✅ แปลงเป็น format ที่ Frontend ต้องการ { start: "07:30", end: "10:30" }
      event.time_slots = slots.map((s) => ({
        start: s.time_start?.substring(0, 5) || "",
        end: s.time_end?.substring(0, 5) || "",
      }));
    }

    // ✅ Animals พร้อมชื่อ location
    const [animals] = await pool.query(
      `SELECT 
         a.animals_id, a.animals_name, a.animals_title, a.animals_image,
         a.animals_desciption, s.species_name, s.icon_path AS species_icon,
         l.locations_name
       FROM animals a
       LEFT JOIN animal_species s ON s.species_id = a.species_id
       LEFT JOIN locations l ON a.locations_id = l.locations_id
       WHERE a.locations_id = ?`,
      [id]
    );

    res.json({ location: locRows[0], events, animals });
  } catch (err) {
    console.error("Get location details error:", err);
    res.status(500).json({ message: "Failed to fetch location details" });
  }
};