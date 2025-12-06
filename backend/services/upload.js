const path = require("path");

function pick(v) {
  return Array.isArray(v) ? v[0] : v;
}

function isYMD(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

function coerceYMD(s) {
  if (!s) return "";
  if (isYMD(s)) return s;
  return String(s).slice(0, 10);
}

function formatDateToYMDLoose(s) {
  return coerceYMD(s);
}

function mapRole(role) {
  const roleMap = {
    Super: "SUPER_ADMIN",
    Event: "EVENT_ADMIN",
    Location: "LOCATION_ADMIN",
    News: "NEWS_ADMIN",
    Animal: "ANIMAL_ADMIN",
  };
  return roleMap[role] || role;
}

function normalizeIp(ip) {
  if (ip === "::1") return "127.0.0.1";
  if (ip.startsWith("::ffff:")) return ip.replace("::ffff:", "");
  return ip;
}

module.exports = {
  pick,
  isYMD,
  coerceYMD,
  formatDateToYMDLoose,
  mapRole,
  normalizeIp,
};
