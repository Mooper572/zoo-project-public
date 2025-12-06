// frontend/admin/storage.js
const LS_KEY_PROFILE = "zoo_admin_profile";

function saveProfile(p) {
  localStorage.setItem(LS_KEY_PROFILE, JSON.stringify(p || {}));
}

function getProfile() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY_PROFILE) || "{}");
  } catch {
    return {};
  }
}

function clearProfile() {
  localStorage.removeItem(LS_KEY_PROFILE);
}

function getRole() {
  const p = getProfile();
  return p && p.role ? p.role : "";
}

function isLoggedIn() {
  const p = getProfile();
  return Boolean(p && p.admin_id);
}
