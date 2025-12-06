// ✅ Import modules
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// ✅ Security & Utility modules
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const app = express();

/* ===================== 🔐 SECURITY MIDDLEWARE (Production CSP FIXED) ===================== */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'", "http://127.0.0.1:5500"],   // ⭐ allow static html from live server

        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "'unsafe-eval'",
          "blob:",
          "http://127.0.0.1:5500",                         // ⭐ allow live server js
          "https://cdn.jsdelivr.net",
          "https://cdnjs.cloudflare.com",
          "https://maps.googleapis.com",
          "https://maps.gstatic.com",
        ],

        scriptSrcAttr: ["'self'", "'unsafe-inline'"],

        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "http://127.0.0.1:5500",                         // ⭐ allow live server css
          "https://fonts.googleapis.com",
          "https://cdn.jsdelivr.net",
        ],

        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],

        imgSrc: [
          "'self'",
          "data:",
          "blob:",
          "https://maps.gstatic.com",
          "https://maps.googleapis.com",
          "http://localhost:8000",
          "http://127.0.0.1:8000",
          "http://localhost:8000/uploads",
          "http://127.0.0.1:8000/uploads",
          "http://localhost:8000/image",
          "http://127.0.0.1:8000/image",
        ],

        connectSrc: [
          "'self'",
          "blob:",
          "data:",
          "http://127.0.0.1:5500",                        // ⭐ allow fetch → fb-comment.html
          "https://maps.googleapis.com",
          "https://maps.gstatic.com",
          "https://mapsresources-pa.googleapis.com",
          "https://cdn.jsdelivr.net",
          "http://localhost:8000",
          "http://127.0.0.1:8000",
        ],

        workerSrc: ["'self'", "blob:"],

        frameSrc: ["'self'", "https://www.google.com"],
      },
    },

    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
  })
);

/* ===================== 🌍 GLOBAL CORS ===================== */
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5500",
      "http://127.0.0.1:5500",
      "http://localhost:8000",
      "http://127.0.0.1:8000",
    ],
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "x-role", "Authorization"],
  })
);

/* ===================== 🚫 DISABLE BROWSER CACHE ===================== */
app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

/* ===================== 📦 BODY PARSER ===================== */
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

/* ===================== 🖼️ STATIC FILES ===================== */
app.use("/uploads", express.static(path.join(__dirname, "upload")));
app.use(
  "/icon_animal",
  express.static(path.join(__dirname, "../frontend/public/icon_animal"))
);
app.use(
  "/icon_category",
  express.static(path.join(__dirname, "../frontend/public/icon_category"))
);
app.use(
  "/image",
  express.static(path.join(__dirname, "../frontend/public/image"))
);
app.use("/public", express.static(path.join(__dirname, "../frontend/public")));
app.use("/frontend", express.static(path.join(__dirname, "../frontend")));

// ⭐ user site static
app.use("/user", express.static(path.join(__dirname, "../frontend/user")));

/* ===================== 🏠 ROOT PAGE ===================== */
app.get("/", (req, res) => {
  res.sendFile(
    path.join(__dirname, "../frontend/admin/pages/login_page/login.html")
  );
});

/* ===================== 🚏 ROUTES ===================== */
const authRoutes = require("./routes/auth.routes");
const animalsRoutes = require("./routes/animals.routes");
const eventsRoutes = require("./routes/events.routes");
const locationsRoutes = require("./routes/locations.routes");
const newsRoutes = require("./routes/news.routes");
const adminsRoutes = require("./routes/admins.routes");
const feedbackRoutes = require("./routes/feedback.routes");
const visitsRoutes = require("./routes/visits.routes");

app.use("/api/auth", authRoutes);
app.use("/api/animals", animalsRoutes);
app.use("/api/events", eventsRoutes);
app.use("/api/locations", locationsRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/admins", adminsRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/visits", visitsRoutes);

/* ===================== 🩺 HEALTH CHECK ===================== */
app.get("/api/health", (req, res) => {
  res.json({ ok: true, secure: true });
});

/* ===================== 🗺️ CONFIG ROUTE ===================== */
app.get("/api/config/maps-key", (req, res) => {
  res.json({ key: process.env.GOOGLE_MAPS_API_KEY });
});

/* ===================== 🚀 START SERVER ===================== */
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`✅ Server running at: http://localhost:${PORT}`);
  console.log(
    `➡ Admin:   http://localhost:${PORT}/frontend/admin/pages/login_page/login.html`
  );
  console.log(`➡ User:    http://localhost:${PORT}/user/map.html`);
});
