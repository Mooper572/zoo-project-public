// ✅ ดึง token และ role จาก localStorage/sessionStorage
function getAuthHeaders() {
  const token = localStorage.getItem("token");
  const role =
    sessionStorage.getItem("role") || localStorage.getItem("role") || "";
  return {
    Authorization: token ? `Bearer ${token}` : "",
    "x-role": role,
  };
}

// ✅ ตรวจว่าล็อกอินหรือยัง
function checkLogin() {
  const token = localStorage.getItem("token");
  const role = sessionStorage.getItem("role");
  if (!token || !role) {
    alert("Please login first.");
    window.location.href =
      "/frontend/admin/pages/login_page/login.html";
  }
}
