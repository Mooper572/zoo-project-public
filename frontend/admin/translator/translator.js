/**
 * ========================================
 * Khon Kaen Zoo - Translation System
 * ========================================
 * จัดการการแปลภาษา EN/TH สำหรับระบบ Admin
 */

class Translator {
  constructor() {
    this.currentLanguage = 'en';
    this.translations = {};
    this.observers = [];
    this.isReady = false;
    this.loadPromise = null;
  }

  /**
   * เริ่มต้นระบบแปลภาษา
   */
  async init() {
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = (async () => {
      try {
        // โหลดภาษาที่บันทึกไว้
        const savedLanguage = localStorage.getItem('preferredLanguage') || 'en';
        await this.loadLanguage(savedLanguage);
        this.isReady = true;
      } catch (error) {
        console.error('❌ Translator init failed:', error);
        // Fallback to English if failed
        this.currentLanguage = 'en';
        this.isReady = true;
      }
    })();

    return this.loadPromise;
  }

  /**
   * โหลดไฟล์ภาษา
   */
  async loadLanguage(language) {
    try {
      // สร้าง path ที่ถูกต้อง
      const basePath = window.location.origin;
      const url = `${basePath}/frontend/admin/translator/${language}.json`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to load language: ${language} (${response.status})`);
      }
      
      this.translations = await response.json();
      this.currentLanguage = language;
      localStorage.setItem('preferredLanguage', language);
      
      // แจ้งเตือน observers ทั้งหมด
      this.notifyObservers();
      
      return true;
    } catch (error) {
      console.error('❌ Error loading language:', error);
      return false;
    }
  }

  /**
   * แปลข้อความ
   * @param {string} key - คีย์ของข้อความ เช่น 'header.locations' หรือ 'common.save'
   * @param {object} params - พารามิเตอร์สำหรับแทนที่ในข้อความ เช่น { name: 'John' }
   */
  t(key, params = {}) {
    if (!this.isReady) {
      return key;
    }

    const keys = key.split('.');
    let value = this.translations;

    // ค้นหาค่าตาม key
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return key;
      }
    }

    // แทนที่พารามิเตอร์ในข้อความ
    if (typeof value === 'string' && Object.keys(params).length > 0) {
      return value.replace(/\{(\w+)\}/g, (match, param) => {
        return params[param] !== undefined ? params[param] : match;
      });
    }

    return value;
  }

  /**
   * เปลี่ยนภาษา
   */
  async changeLanguage(language) {
    if (language === this.currentLanguage) {
      return true;
    }

    const success = await this.loadLanguage(language);
    if (success) {
      this.updateDOM();
      
      // แจ้งให้หน้าอื่นๆ รู้ว่ามีการเปลี่ยนภาษา
      localStorage.setItem('languageChanged', Date.now().toString());
    }
    return success;
  }

  /**
   * สลับภาษา EN/TH
   */
  async toggleLanguage() {
    const newLanguage = this.currentLanguage === 'en' ? 'th' : 'en';
    return await this.changeLanguage(newLanguage);
  }

  /**
   * อัพเดต DOM elements ที่มี data-i18n attribute
   */
  updateDOM() {
    // อัพเดต text content
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
      const key = element.getAttribute('data-i18n');
      const translation = this.t(key);
      
      if (translation && translation !== key) {
        // เก็บ children elements ไว้
        const children = Array.from(element.children);
        element.textContent = translation;
        // ใส่ children กลับเข้าไป
        children.forEach(child => element.appendChild(child));
      }
    });

    // อัพเดต placeholder
    const placeholders = document.querySelectorAll('[data-i18n-placeholder]');
    placeholders.forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      const translation = this.t(key);
      
      if (translation && translation !== key) {
        element.placeholder = translation;
      }
    });

    // อัพเดต title
    const titles = document.querySelectorAll('[data-i18n-title]');
    titles.forEach(element => {
      const key = element.getAttribute('data-i18n-title');
      const translation = this.t(key);
      
      if (translation && translation !== key) {
        element.title = translation;
      }
    });

    // อัพเดต value (สำหรับ buttons)
    const values = document.querySelectorAll('[data-i18n-value]');
    values.forEach(element => {
      const key = element.getAttribute('data-i18n-value');
      const translation = this.t(key);
      
      if (translation && translation !== key) {
        element.value = translation;
      }
    });

    // อัพเดต aria-label
    const ariaLabels = document.querySelectorAll('[data-i18n-aria]');
    ariaLabels.forEach(element => {
      const key = element.getAttribute('data-i18n-aria');
      const translation = this.t(key);
      
      if (translation && translation !== key) {
        element.setAttribute('aria-label', translation);
      }
    });
  }

  /**
   * เพิ่ม observer สำหรับติดตามการเปลี่ยนภาษา
   */
  subscribe(callback) {
    if (typeof callback !== 'function') {
      console.error('❌ Callback must be a function');
      return () => {};
    }
    
    this.observers.push(callback);
    
    // Return unsubscribe function
    return () => {
      this.observers = this.observers.filter(obs => obs !== callback);
    };
  }

  /**
   * แจ้งเตือน observers ทั้งหมด
   */
  notifyObservers() {
    this.observers.forEach(callback => {
      try {
        callback(this.currentLanguage);
      } catch (error) {
        console.error('❌ Error in observer callback:', error);
      }
    });
  }

  /**
   * ดึงภาษาปัจจุบัน
   */
  getCurrentLanguage() {
    return this.currentLanguage;
  }

  /**
   * ตรวจสอบว่าเป็นภาษาไทยหรือไม่
   */
  isThaiLanguage() {
    return this.currentLanguage === 'th';
  }

  /**
   * ตรวจสอบว่าเป็นภาษาอังกฤษหรือไม่
   */
  isEnglishLanguage() {
    return this.currentLanguage === 'en';
  }

  /**
   * ดึงชื่อภาษาแบบเต็ม
   */
  getLanguageName() {
    const names = {
      'en': 'English',
      'th': 'ไทย'
    };
    return names[this.currentLanguage] || this.currentLanguage;
  }

  /**
   * ดึง object แปลทั้งหมดของ section
   */
  getSection(section) {
    return this.translations[section] || {};
  }

  /**
   * ตรวจสอบว่า translator พร้อมใช้งานหรือยัง
   */
  isInitialized() {
    return this.isReady;
  }

  /**
   * รอให้ translator พร้อมใช้งาน
   */
  async waitUntilReady() {
    if (this.isReady) return true;
    
    if (!this.loadPromise) {
      await this.init();
    } else {
      await this.loadPromise;
    }
    
    return this.isReady;
  }

  /**
   * แปลข้อความแบบ inline HTML (สำหรับ dynamic content)
   */
  translateHTML(htmlString, params = {}) {
    if (!htmlString) return '';
    
    // แทนที่ placeholders แบบ {{key}}
    return htmlString.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
      const trimmedKey = key.trim();
      return this.t(trimmedKey, params);
    });
  }

  /**
   * Format date based on current language
   */
  formatDate(dateString, format = 'short') {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const locale = this.currentLanguage === 'th' ? 'th-TH' : 'en-US';
    
    const formats = {
      short: { day: 'numeric', month: 'short' },
      long: { day: 'numeric', month: 'long', year: 'numeric' },
      full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
    };
    
    return date.toLocaleDateString(locale, formats[format] || formats.short);
  }

  /**
   * Format number based on current language
   */
  formatNumber(number, decimals = 0) {
    if (number === null || number === undefined) return '';
    
    const locale = this.currentLanguage === 'th' ? 'th-TH' : 'en-US';
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(number);
  }

  /**
   * Clear all cached data
   */
  clearCache() {
    this.translations = {};
    this.isReady = false;
    localStorage.removeItem('preferredLanguage');
  }
}

// สร้าง instance เดียวสำหรับทั้งแอป (Singleton Pattern)
const translator = new Translator();

// Auto-initialize เมื่อโหลด script
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    translator.init().catch(err => {
      console.error('❌ Failed to initialize translator:', err);
    });
  });
} else {
  // Document already loaded
  translator.init().catch(err => {
    console.error('❌ Failed to initialize translator:', err);
  });
}

// Listen for language changes from other tabs/windows
window.addEventListener('storage', (e) => {
  if (e.key === 'languageChanged' && e.newValue) {
    const currentLang = localStorage.getItem('preferredLanguage');
    if (currentLang && currentLang !== translator.getCurrentLanguage()) {
      translator.loadLanguage(currentLang).then(() => {
        translator.updateDOM();
      });
    }
  }
});

// Export สำหรับใช้งาน
if (typeof module !== 'undefined' && module.exports) {
  module.exports = translator;
}

// Global access
window.translator = translator;