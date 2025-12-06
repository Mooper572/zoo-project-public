const path = require("path");
const fs = require("fs");
const { formidable } = require("formidable");
const { pool } = require("../db/pool");
const { pick, formatDateToYMDLoose } = require("../services/upload");

/**
 * ✅ CREATE EVENT (รองรับหลายรอบเวลา)
 * @route POST /events
 * @access EVENT_ADMIN, SUPER_ADMIN
 */
exports.createEvent = async (req, res) => {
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
      console.error("Form parse error (POST /events):", err);
      return res.status(500).json({ message: "Upload error: " + err.message });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const events_name = pick(fields.events_name);
      const events_title = pick(fields.events_title);
      const events_description = pick(fields.events_description);
      const events_date_start = pick(fields.events_date_start);
      const events_date_end = pick(fields.events_date_end);
      const events_category = pick(fields.events_category);
      const locations_id = pick(fields.locations_id);

      // ⭐ รับหลายรอบเวลาจาก Frontend (JSON string)
      const time_slots_json = pick(fields.time_slots);
      let time_slots = [];

      if (time_slots_json) {
        try {
          time_slots = JSON.parse(time_slots_json);
        } catch (e) {
          console.error("Failed to parse time_slots:", e);
        }
      }

      // Validation
      if (!events_name || !events_date_start || !events_date_end) {
        await connection.rollback();
        return res.status(400).json({ message: "Missing required fields" });
      }

      // รอบแรก (primary) - เก็บใน events table
      const validSlots = time_slots.filter(slot => slot.start && slot.end);
      const primary_slot = validSlots[0] || {};
      const events_time_start = primary_slot.start || null;
      const events_time_end = primary_slot.end || null;

      // Upload image
      let image = "";
      if (files.image) {
        const file = Array.isArray(files.image) ? files.image[0] : files.image;
        if (file.size > 0 && file.filepath) {
          image = "uploads/" + path.basename(file.filepath);
        }
      }

      // 1. สร้าง Event
      const [result] = await connection.query(
        `INSERT INTO events 
        (events_name, events_title, events_description, events_image,
         events_date_start, events_date_end, events_time_start, events_time_end,
         events_category, locations_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          events_name,
          events_title,
          events_description,
          image,
          events_date_start,
          events_date_end,
          events_time_start,
          events_time_end,
          events_category,
          locations_id || null,
        ]
      );

      const events_id = result.insertId;

      // 2. เพิ่มรอบเวลาทั้งหมดลง event_time_slots
      if (validSlots.length > 0) {
        for (const slot of validSlots) {
          await connection.query(
            `INSERT INTO event_time_slots (events_id, time_start, time_end) 
             VALUES (?, ?, ?)`,
            [events_id, slot.start, slot.end]
          );
        }
      }

      await connection.commit();
      res.status(201).json({ message: "Event created successfully" });
    } catch (error) {
      await connection.rollback();
      console.error("Insert event error:", error);
      res.status(500).json({ message: error.message });
    } finally {
      connection.release();
    }
  });
};

/**
 * ✅ GET ALL EVENTS
 */
exports.getEvents = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        e.events_id,
        e.events_name,
        e.events_title,
        e.events_description,
        e.events_image,
        e.events_date_start,
        e.events_date_end,
        e.events_time_start,
        e.events_time_end,
        e.events_category,
        e.locations_id,
        l.locations_name,
        l.locations_title
      FROM events e
      LEFT JOIN locations l ON l.locations_id = e.locations_id
      ORDER BY 
        e.events_date_start ASC,
        e.events_time_start ASC
    `);

    const formatted = rows.map((r) => ({
      ...r,
      events_date_start: formatDateToYMDLoose(r.events_date_start),
      events_date_end: formatDateToYMDLoose(r.events_date_end),
      events_time_start: r.events_time_start?.substring(0, 5),
      events_time_end: r.events_time_end?.substring(0, 5),
    }));

    res.json(formatted);
  } catch (err) {
    console.error("❌ Fetch events error:", err);
    res.status(500).json({ message: "Failed to load events" });
  }
};

/**
 * ✅ GET ONE EVENT (พร้อมรอบเวลาทั้งหมด)
 */
exports.getEventById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT 
        e.*, l.locations_name, l.locations_title
       FROM events e
       LEFT JOIN locations l ON l.locations_id = e.locations_id
       WHERE e.events_id = ?`,
      [id]
    );

    if (!rows.length)
      return res.status(404).json({ message: "Event not found" });

    const event = rows[0];
    event.events_date_start = formatDateToYMDLoose(event.events_date_start);
    event.events_date_end = formatDateToYMDLoose(event.events_date_end);

    // ⭐ ดึงรอบเวลาทั้งหมด
    const [slots] = await pool.query(
      `SELECT time_start, time_end 
       FROM event_time_slots 
       WHERE events_id = ? 
       ORDER BY time_start`,
      [id]
    );

    event.time_slots = slots.map((s) => ({
      start: s.time_start?.substring(0, 5) || "",
      end: s.time_end?.substring(0, 5) || "",
    }));

    res.json(event);
  } catch (err) {
    console.error("Fetch event by id error:", err);
    res.status(500).json({ message: "Failed to fetch event" });
  }
};

/**
 * ✅ UPDATE EVENT (รองรับหลายรอบเวลา)
 */
exports.updateEvent = async (req, res) => {
  const { id } = req.params;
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
      console.error("Form parse error (PATCH /events):", err);
      return res.status(500).json({ message: "Upload error: " + err.message });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const events_name = pick(fields.events_name);
      const events_title = pick(fields.events_title);
      const events_description = pick(fields.events_description);
      const events_date_start = pick(fields.events_date_start);
      const events_date_end = pick(fields.events_date_end);
      const events_category = pick(fields.events_category);
      const locations_id = pick(fields.locations_id);

      // ⭐ รับรอบเวลาใหม่
      const time_slots_json = pick(fields.time_slots);
      let time_slots = [];

      if (time_slots_json) {
        try {
          time_slots = JSON.parse(time_slots_json);
        } catch (e) {
          console.error("Failed to parse time_slots:", e);
        }
      }

      const validSlots = time_slots.filter(slot => slot.start && slot.end);
      const primary_slot = validSlots[0] || {};
      const events_time_start = primary_slot.start || null;
      const events_time_end = primary_slot.end || null;

      let image = null;
      if (files.image) {
        const file = Array.isArray(files.image) ? files.image[0] : files.image;
        if (file.size > 0 && file.filepath) {
          image = "uploads/" + path.basename(file.filepath);
        }
      }

      // 1. Update Event
      const query = image
        ? `UPDATE events
           SET events_name=?, events_title=?, events_description=?, events_image=?,
               events_date_start=?, events_date_end=?, events_time_start=?, events_time_end=?,
               events_category=?, locations_id=?
           WHERE events_id=?`
        : `UPDATE events
           SET events_name=?, events_title=?, events_description=?,
               events_date_start=?, events_date_end=?, events_time_start=?, events_time_end=?,
               events_category=?, locations_id=?
           WHERE events_id=?`;

      const params = image
        ? [
            events_name,
            events_title,
            events_description,
            image,
            events_date_start,
            events_date_end,
            events_time_start,
            events_time_end,
            events_category,
            locations_id || null,
            id,
          ]
        : [
            events_name,
            events_title,
            events_description,
            events_date_start,
            events_date_end,
            events_time_start,
            events_time_end,
            events_category,
            locations_id || null,
            id,
          ];

      await connection.query(query, params);

      // 2. ลบรอบเวลาเก่าทั้งหมด
      await connection.query(
        `DELETE FROM event_time_slots WHERE events_id = ?`,
        [id]
      );

      // 3. เพิ่มรอบเวลาใหม่
      if (validSlots.length > 0) {
        for (const slot of validSlots) {
          await connection.query(
            `INSERT INTO event_time_slots (events_id, time_start, time_end) 
             VALUES (?, ?, ?)`,
            [id, slot.start, slot.end]
          );
        }
      }

      await connection.commit();
      res.json({ message: "Event updated successfully" });
    } catch (err) {
      await connection.rollback();
      console.error("Update event error:", err);
      res.status(500).json({ message: "Failed to update event" });
    } finally {
      connection.release();
    }
  });
};

/**
 * ✅ DELETE EVENT
 */
exports.deleteEvent = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      "SELECT events_image FROM events WHERE events_id = ?",
      [id]
    );

    if (rows.length && rows[0].events_image) {
      const fixedPath = rows[0].events_image
        .replace(/^uploads\//, "upload/")
        .replace(/^\/?uploads\//, "upload/");
      const filePath = path.join(__dirname, "..", fixedPath);

      fs.unlink(filePath, (err) => {
        if (err) {
          console.warn("⚠️ ไม่สามารถลบไฟล์ได้:", err.message);
        } else {
          console.log("🗑️ ลบรูป event สำเร็จ:", filePath);
        }
      });
    }

    // ⭐ CASCADE จะลบ event_time_slots อัตโนมัติ
    await pool.query("DELETE FROM events WHERE events_id = ?", [id]);
    res.json({ message: "✅ Event deleted successfully" });
  } catch (err) {
    console.error("Delete event error:", err);
    res.status(500).json({ message: "Failed to delete event" });
  }
};