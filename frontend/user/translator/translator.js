let currentLanguage = localStorage.getItem('userLanguage') || 'th';
let translations = {};

// โหลดไฟล์แปลภาษา
async function loadTranslations(lang) {
    try {
        const response = await fetch(`/frontend/user/translator/${lang}.json`);
        translations = await response.json();
        currentLanguage = lang;
        localStorage.setItem('userLanguage', lang);
        
        updatePageTexts();        // แปลหน้าเดิม
        updateLanguageDropdown(); // อัพเดท dropdown
        
        window.dispatchEvent(new Event("languageChanged"));

    } catch (error) {
        console.error('❌ Error loading translations:', error);
    }
}

// ฟังก์ชันแปลข้อความ
function translate(key) {
    return translations[key] || key;
}

// อัพเดทข้อความในหน้า (DOM ปัจจุบัน)
function updatePageTexts() {
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        const translated = translate(key);

        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
            element.placeholder = translated;
        } else {
            element.textContent = translated;
        }
    });
}

/* =====================================================
   ⭐ ใหม่: รองรับ DOM ที่ถูกโหลดแบบ dynamic เช่น panel
===================================================== */
function translatePage() {
    updatePageTexts(); // ใช้ logic เดิม ไม่รบกวนของเก่า
}

// อัพเดท checkmark ใน dropdown
function updateLanguageDropdown() {
    document.querySelectorAll('.lang-option').forEach(option => {
        const checkmark = option.querySelector('.checkmark');
        const lang = option.getAttribute('data-lang');
        
        if (lang === currentLanguage) {
            option.classList.add('active');
            if (checkmark) checkmark.style.display = 'inline';
        } else {
            option.classList.remove('active');
            if (checkmark) checkmark.style.display = 'none';
        }
    });
}

// โหลดภาษาเริ่มต้นเมื่อหน้าเว็บโหลด
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        loadTranslations(currentLanguage);
    });
} else {
    loadTranslations(currentLanguage);
}

// Export ฟังก์ชันให้ใช้จากไฟล์อื่น
window.loadTranslations = loadTranslations;
window.translate = translate;
window.updatePageTexts = updatePageTexts;
window.translatePage = translatePage;