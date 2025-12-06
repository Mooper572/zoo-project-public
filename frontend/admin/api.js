// frontend/admin/api.js
const BASE_URL = "http://localhost:8000/api";

function getProfile() {
  try {
    return JSON.parse(localStorage.getItem("zoo_admin_profile") || "{}");
  } catch {
    return {};
  }
}
function getRole() {
  return getProfile()?.role || "";
}
function saveProfile(p) {
  localStorage.setItem("zoo_admin_profile", JSON.stringify(p || {}));
}
function clearProfile() {
  localStorage.removeItem("zoo_admin_profile");
}
function isLoggedIn() {
  return !!getProfile()?.admin_id;
}

async function apiJSON(path, { method = "GET", headers = {}, body } = {}) {
  const h = {
    "Content-Type": "application/json",
    ...(getRole() ? { role: getRole() } : {}),
    ...headers,
  };
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: h,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok)
    throw new Error(
      (data && (data.message || data.error)) || `HTTP ${res.status}`
    );
  return data;
}

async function apiForm(path, formData, method = "POST") {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { ...(getRole() ? { role: getRole() } : {}) }, // ห้ามใส่ Content-Type เอง
    body: formData,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok)
    throw new Error(
      (data && (data.message || data.error)) || `HTTP ${res.status}`
    );
  return data;
}
