/** =========================
 * โหลด feedback modal HTML
 * ========================= */
async function loadFeedbackModal() {
  try {
    const container = document.getElementById("feedback-modal-container");
    if (!container) {
      console.warn("⚠ feedback-modal-container NOT FOUND");
      return;
    }

    const res = await fetch("/frontend/admin/components/feedback/fb-comment.html");
    container.innerHTML = await res.text();

    setTimeout(() => {
      loadFeedbackScript();
    }, 0);

  } catch (err) {
    console.error("❌ Error loading modal:", err);
  }
}

/** ======================================================
 * โหลด fb-comment.js หลังจาก fb-comment.html โหลดเสร็จ
 * ====================================================== */
function loadFeedbackScript() {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/frontend/admin/components/feedback/fb-comment.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load fb-comment.js"));
    document.body.appendChild(script);
  });
}

/** =========================
 * เปิด modal
 * ========================= */
window.openFeedbackModal = function () {
  const modal = document.getElementById("fbModalBackdrop");
  if (!modal) {
    console.warn("⚠ fbModalBackdrop NOT FOUND");
    return;
  }

  modal.style.display = "flex";

  if (typeof window.loadFeedbackData === "function") {
    window.loadFeedbackData();
  }
};

/** =========================
 * PREFIX TRANSLATION
 * ========================= */
function getTranslatedPrefix(gender) {
  if (gender === "female") {
    return window.translator?.t("management.ms") || "Ms.";
  }
  if (gender === "male") {
    return window.translator?.t("management.mr") || "Mr.";
  }
  return "";
}

/** =========================
 * HEADER INITIALIZATION
 * ========================= */
async function initializeHeaderUser() {
  const firstname = sessionStorage.getItem("firstname");
  const lastname = sessionStorage.getItem("lastname");
  const gender = (sessionStorage.getItem("gender") || "").toLowerCase();

  if (!firstname || !lastname) {
    window.location.replace("/frontend/admin/pages/login_page/login.html");
    return;
  }

  await window.translator?.waitUntilReady();

  const prefix = getTranslatedPrefix(gender);
  const span = document.querySelector("header .user-button span");

  if (span) {
    span.textContent = `${prefix} ${firstname} ${lastname}`;
  }

  window.translator?.subscribe(() => {
    const newPrefix = getTranslatedPrefix(gender);
    if (span) span.textContent = `${newPrefix} ${firstname} ${lastname}`;
  });
}

function checkLogin() {
  const firstname = sessionStorage.getItem("firstname");
  const lastname = sessionStorage.getItem("lastname");

  if (!firstname || !lastname) {
    window.location.replace("/frontend/admin/pages/login_page/login.html");
  }
}

function renderHeaderByRole() {
  const role = (sessionStorage.getItem("role") || "").toUpperCase();
  const adminMenu = document.querySelector("#menu-admin");

  if (!adminMenu) return;

  adminMenu.style.setProperty(
    "display",
    role === "SUPER_ADMIN" ? "inline-block" : "none",
    "important"
  );
}

function checkRoleAndNav() {
  const role = sessionStorage.getItem("role");
  const currentPage = window.location.pathname.split("/").pop();

  if (currentPage === "management.html" && role !== "SUPER_ADMIN") {
    Swal.fire("Forbidden", "You are not allowed to access this page.", "error")
      .then(() => {
        window.location.replace(
          "/frontend/admin/pages/location_page/locations.html"
        );
      });
  }
}

/** =========================
 * ⭐ LANGUAGE DROPDOWN
 * ========================= */
let isTranslating = false;

async function setupLanguageDropdown() {
  const languageBtn = document.getElementById('languageBtn');
  const languageMenu = document.getElementById('languageMenu');
  const languageOptions = document.querySelectorAll('.language-option');
  
  if (!languageBtn || !languageMenu) {
    console.warn('⚠️ Language dropdown elements not found');
    return;
  }

  // ⭐ ปิด transition กัน flash ตอนโหลดหน้า
  languageMenu.style.transition = "none";
  setTimeout(() => {
    languageMenu.style.transition = "";
  }, 50);

  if (window.translator) {
    try {
      await window.translator.waitUntilReady();
    } catch (error) {}
  }

  // ⭐ ปรับจาก toggle → เปิด/ปิดแบบควบคุม (กันเด้ง)
  languageBtn.addEventListener('click', (e) => {
    e.stopPropagation();

    const isOpen = languageMenu.classList.contains("show");
    languageMenu.classList.remove("show");
    if (!isOpen) languageMenu.classList.add("show");

    updateLanguageCheckmarks();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.language-dropdown')) {
      languageMenu.classList.remove('show');
    }
  });

  languageOptions.forEach(option => {
    option.addEventListener('click', async (e) => {
      e.stopPropagation();
      const selectedLang = option.getAttribute('data-lang');
      
      if (selectedLang && !isTranslating) {
        await changeLanguage(selectedLang);
        languageMenu.classList.remove('show');
      }
    });
  });

  updateLanguageCheckmarks();
}

async function changeLanguage(lang) {
  if (isTranslating || !window.translator) return;

  try {
    await window.translator.waitUntilReady();
  } catch (error) {
    return;
  }
  
  const currentLang = window.translator.getCurrentLanguage();
  if (currentLang === lang) return;
  
  isTranslating = true;
  const languageBtn = document.getElementById('languageBtn');
  if (languageBtn) languageBtn.style.opacity = '0.5';
  
  try {
    const success = await window.translator.changeLanguage(lang);
    if (success) updateLanguageCheckmarks();
  } catch (error) {
  } finally {
    isTranslating = false;
    if (languageBtn) languageBtn.style.opacity = '1';
  }
}

function updateLanguageCheckmarks() {
  if (!window.translator) return;

  const currentLang = window.translator.getCurrentLanguage();
  const checkEN = document.getElementById('check-en');
  const checkTH = document.getElementById('check-th');

  if (checkEN) checkEN.style.display = currentLang === 'en' ? 'block' : 'none';
  if (checkTH) checkTH.style.display = currentLang === 'th' ? 'block' : 'none';
}

/** =========================
 * LOGOUT WITH Anti-Back
 * ========================= */
function confirmLogout() {
  const title = window.translator?.t('header.logout') || 'Log out';
  const text = window.translator?.t('header.logoutConfirm') || 'Do you want to log out from your account?';
  const confirmText = window.translator?.t('header.logout') || 'Yes, log out';
  const cancelText = window.translator?.t('common.cancel') || 'Cancel';
  
  Swal.fire({
    title: title,
    text: text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#768e3e",
    cancelButtonColor: "#aaa",
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    customClass: {
        popup: "custom-logout-popup",
        title: "custom-logout-title",
        confirmButton: "custom-logout-confirm",
        cancelButton: "custom-logout-cancel",
        htmlContainer: "custom-logout-text",
      }
  }).then((result) => {
    if (result.isConfirmed) {
      sessionStorage.clear();
      window.history.pushState(null, "", window.location.href);
      window.onpopstate = function () {
        window.history.pushState(null, "", window.location.href);
      };

      window.location.replace("/frontend/admin/pages/login_page/login.html");
    }
  });
}

/** =========================
 * ⭐ LOAD TRANSLATOR
 * ========================= */
async function loadTranslator() {
  return new Promise((resolve, reject) => {
    if (window.translator) {
      window.translator.waitUntilReady()
        .then(() => resolve())
        .catch((err) => reject(err));
      return;
    }
    
    const script = document.createElement('script');
    script.src = '/frontend/admin/translator/translator.js';
    
    script.onload = async () => {
      let attempts = 0;
      const maxAttempts = 50;
      
      const waitForTranslator = setInterval(async () => {
        attempts++;
        
        if (window.translator && window.translator.isInitialized()) {
          clearInterval(waitForTranslator);
          resolve();
        } else if (attempts >= maxAttempts) {
          clearInterval(waitForTranslator);
          reject(new Error('Translator initialization timeout'));
        }
      }, 100);
    };
    
    script.onerror = () => reject(new Error('Failed to load translator.js'));
    
    document.head.appendChild(script);
  });
}

/** =========================
 * ON PAGE LOAD
 * ========================= */
async function initializeHeader() {
  try {
    await loadTranslator();
    await setupLanguageDropdown();

    if (window.translator) {
      window.translator.subscribe(updateLanguageCheckmarks);
    }
    
    await loadFeedbackModal();

    initializeHeaderUser();
    checkLogin();
    renderHeaderByRole();
    checkRoleAndNav();

    const btn = document.getElementById("openFeedbackBtn");
    if (btn) {
      btn.addEventListener("click", () => window.openFeedbackModal());
    }
    
  } catch (error) {
    console.error('❌ Error initializing header:', error);
  }
}

window.addEventListener('storage', async (e) => {
  if (e.key === 'languageChanged' && window.translator) {
    const currentLang = localStorage.getItem('preferredLanguage');
    if (currentLang && currentLang !== window.translator.getCurrentLanguage()) {
      try {
        await window.translator.waitUntilReady();
        await window.translator.changeLanguage(currentLang);
        updateLanguageCheckmarks();
      } catch (error) {}
    }
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  const headerElement = document.querySelector("header");
  if (headerElement && headerElement.querySelector(".user-button")) {
    await initializeHeader();
  }
});

window.initializeHeaderAfterLoad = initializeHeader;
