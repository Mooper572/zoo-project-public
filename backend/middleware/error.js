// backend/middleware/error.js
module.exports = function errorHandler(err, _req, res, _next) {
  console.error("❌ Error:", err);
  res.status(err.status || 500).json({ message: err.message || "Internal Server Error" });
};
