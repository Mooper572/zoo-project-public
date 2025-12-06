/* ===============================
   details.js (User version with Multi-language)
   =============================== */

window.API_BASE_URL = window.API_BASE_URL || "http://127.0.0.1:8000/api";
const IMG_BASE_URL = "http://127.0.0.1:8000";

let events = [];
let animals = [];
let currentIndex = 0;
let combinedList = [];
let currentPopup = null;

/* ---------- เช็กว่าวันนี้หรือไม่ ---------- */
function isTodayRange(startStr, endStr) {
  if (!startStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(startStr);
  start.setHours(0, 0, 0, 0);

  const end = endStr ? new Date(endStr) : new Date(startStr);
  end.setHours(0, 0, 0, 0);

  return today >= start && today <= end;
}

/* ---------- โหลดข้อมูลรวม (event + animal) ---------- */
async function loadDetailsByLocation(locationId, popupRef = null) {
  try {
    currentPopup = { locationId: locationId, ref: popupRef };

    const res = await fetch(`${window.API_BASE_URL}/locations/${locationId}/details`);
    if (!res.ok) throw new Error("Failed to load location details");

    const data = await res.json();
    const { events: allEvents = [], animals: allAnimals = [] } = data;

    events = allEvents.filter((ev) =>
      isTodayRange(ev.events_date_start, ev.events_date_end)
    );
    animals = allAnimals;

    combinedList = [
      ...events.map((ev) => ({ type: "event", data: ev })),
      ...animals.map((an) => ({ type: "animal", data: an })),
    ];

    if (combinedList.length > 0) {
      currentIndex = 0;
      showDetail(currentIndex);
      toggleNavButtons();
    } else {
      closeCard();
    }
  } catch (err) {
    console.error("โหลดข้อมูลไม่ได้:", err);
  }
}

/* ---------- แสดงผล ---------- */
function showDetail(index) {
  const item = combinedList[index];
  if (!item) return;

  if (item.type === "event") renderEventCard(item.data);
  else if (item.type === "animal") renderAnimalCard(item.data);
}

/* ---------- แปลงเวลา ---------- */
function formatTimeTo12Hour(timeStr) {
  if (!timeStr) return "-";
  const [h, m] = timeStr.split(":");
  let hours = parseInt(h, 10);
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${m || "00"} ${ampm}`;
}

/* ---------- อัพเดทข้อความที่แปล ---------- */
function updateTranslatedTexts() {
  if (typeof updatePageTexts === "function") {
    setTimeout(() => {
      updatePageTexts();
    }, 50);
  }
}

/* ---------- Event (รองรับหลายรอบเวลา) ---------- */
async function renderEventCard(ev) {
  const panel = document.getElementById("side-panel");
  if (!panel) return;

  const html = await fetch("/frontend/user/card-map/card-event.html").then((r) => r.text());
  panel.innerHTML = html;

  document.getElementById("eventImage").src = ev.events_image
    ? `${IMG_BASE_URL}/${ev.events_image.replace(/^\/+/, "")}`
    : `${IMG_BASE_URL}/image/no-image.png`;

  document.getElementById("eventName").textContent = ev.events_name || "(No name)";
  document.getElementById("eventTitle").textContent = ev.events_title || "";

  const locationId = ev.locations_id || ev.location_id || currentPopup?.locationId;

  const goToMapBtn = panel.querySelector("#goToMapBtn");
  if (goToMapBtn) {
    goToMapBtn.style.cursor = "pointer";
    goToMapBtn.addEventListener("click", () => focusMapOnLocation(locationId));
  }

  document.getElementById("eventDesc").textContent =
    ev.events_description || "No description available.";

  const timeSlotsContainer = document.getElementById("timeSlotsContainer");
  if (timeSlotsContainer) {
    timeSlotsContainer.innerHTML = "";

    const toText = (typeof translate === "function") ? (translate("to") || "to") : "to";

    if (ev.time_slots && ev.time_slots.length > 0) {
      ev.time_slots.forEach((slot) => {
        const timeDiv = document.createElement("div");
        timeDiv.className = "time-section";

        const startTime = formatTimeTo12Hour(slot.start);
        const endTime = formatTimeTo12Hour(slot.end);

        timeDiv.innerHTML = `
          <span>${startTime}</span>
          <span>${toText}</span>
          <span>${endTime}</span>
        `;
        timeSlotsContainer.appendChild(timeDiv);
      });
    } else {
      const startTime = ev.events_time_start
        ? formatTimeTo12Hour(ev.events_time_start)
        : "-";
      const endTime = ev.events_time_end
        ? formatTimeTo12Hour(ev.events_time_end)
        : "-";

      timeSlotsContainer.innerHTML = `
        <div class="time-section">
          <span>${startTime}</span>
          <span>${toText}</span>
          <span>${endTime}</span>
        </div>
      `;
    }
  }

  updateDateBadge(ev.events_date_start, ev.events_date_end);
  toggleNavButtons();
  updateTranslatedTexts();

  const closeBtn = panel.querySelector(".btn-close");
  if (closeBtn) closeBtn.addEventListener("click", closeCard);
}

/* ---------- Animal ---------- */
async function renderAnimalCard(animal) {
  const panel = document.getElementById("side-panel");
  if (!panel) return;

  const html = await fetch("/frontend/user/card-map/card-animal.html").then((r) => r.text());
  panel.innerHTML = html;

  document.getElementById("animalImage").src = animal.animals_image
    ? `${IMG_BASE_URL}/${animal.animals_image.replace(/^\/+/, "")}`
    : `${IMG_BASE_URL}/image/no-image.png`;

  document.getElementById("speciesSelectedIcon").src = animal.species_icon
    ? `${IMG_BASE_URL}/${animal.species_icon.replace(/^\/+/, "")}`
    : `${IMG_BASE_URL}/icon_animal/paw-icon.svg`;

  document.getElementById("animalName").textContent = animal.animals_name || "Unknown";
  document.getElementById("animalTitle").textContent = animal.animals_title || "";

  const locationId = animal.locations_id || animal.location_id || currentPopup?.locationId;

  const goToMapBtn = panel.querySelector("#goToMapBtn");
  if (goToMapBtn) {
    goToMapBtn.style.cursor = "pointer";
    goToMapBtn.addEventListener("click", () => focusMapOnLocation(locationId));
  }

  document.getElementById("animalDesc").textContent =
    animal.animals_desciption || "";

  toggleNavButtons();
  updateTranslatedTexts();

  const closeBtn = panel.querySelector(".btn-close");
  if (closeBtn) closeBtn.addEventListener("click", closeCard);
}

/* ---------- ปุ่ม Prev / Next ---------- */
function toggleNavButtons() {
  const wrapper = document.querySelector(".nav-wrapper");
  const container = document.querySelector(".nav-container");

  const prevBtn = document.querySelector(".btn-prev");
  const nextBtn = document.querySelector(".btn-next");

  const indexLabel = document.getElementById("navIndex");
  const totalLabel = document.getElementById("navTotal");

  // ⭐ added null check ==========  
  if (!prevBtn || !nextBtn) return;
  // =============================

  const total = combinedList.length;
  const index = currentIndex + 1;

  if (total <= 1) {
    if (wrapper) wrapper.style.display = "none";
    return;
  }

  if (wrapper) wrapper.style.display = "flex";
  if (container) container.style.display = "flex";

  if (indexLabel) indexLabel.textContent = index;
  if (totalLabel) totalLabel.textContent = total;

  prevBtn.style.display = "flex";
  nextBtn.style.display = "flex";

  prevBtn.classList.remove("btn-green", "btn-white");
  nextBtn.classList.remove("btn-green", "btn-white");

  if (currentIndex === 0) {
    prevBtn.classList.add("btn-white");
    nextBtn.classList.add("btn-green");
    return;
  }

  if (currentIndex === total - 1) {
    prevBtn.classList.add("btn-green");
    nextBtn.classList.add("btn-white");
    return;
  }

  prevBtn.classList.add("btn-green");
  nextBtn.classList.add("btn-green");
}

/* ---------- ปุ่มในหน้า ---------- */
document.addEventListener("click", (e) => {
  if (e.target.closest(".btn-prev")) {
    e.preventDefault();
    if (currentIndex > 0) {
      currentIndex--;
      showDetail(currentIndex);
    }
  }

  if (e.target.closest(".btn-next")) {
    e.preventDefault();
    if (currentIndex < combinedList.length - 1) {
      currentIndex++;
      showDetail(currentIndex);
    }
  }

  if (e.target.matches(".btn-close")) {
    e.preventDefault();
    closeCard();
  }
});

/* ---------- ปิดการ์ด ---------- */
function closeCard() {
  const panel = document.getElementById("side-panel");
  if (!panel) return;
  panel.classList.remove("open");
  setTimeout(() => (panel.innerHTML = ""), 300);
}

/* ---------- วันที่ (รองรับหลายภาษา) ---------- */
function updateDateBadge(start, end) {
  const badge = document.querySelector(".date-badge");
  if (!badge) return;

  const startDate = new Date(start);
  const endDate = new Date(end || start);
  badge.textContent =
    startDate.getTime() === endDate.getTime()
      ? formatDate(startDate)
      : `${formatDate(startDate)} – ${formatDate(endDate)}`;
  badge.style.color = "#eb2929";
}

function formatDate(dateInput) {
  const date = new Date(dateInput);
  const day = date.getDate();
  
  const currentLang = localStorage.getItem('userLanguage') || 'th';
  const locale = currentLang === 'th' ? 'th-TH' : 'en-US';
  
  const month = date.toLocaleString(locale, { month: 'short' });
  return `${day} ${month}`;
}

/* ---------- พา map ไป marker ---------- */
function focusMapOnLocation(locationId) {
  try {
    const target = window.allLocations?.find(
      (loc) =>
        String(loc.locations_id) === String(locationId) ||
        String(loc.location_id) === String(locationId)
    );
    if (!target || !window.map) return;

    const pos = {
      lat: parseFloat(target.coordinates_lat),
      lng: parseFloat(target.coordinates_long),
    };

    const panel = document.getElementById("side-panel");
    if (panel) {
      panel.classList.remove("open");
      setTimeout(() => {
        panel.innerHTML = "";
        window.map.panTo(pos);
        window.map.setZoom(17);

        if (typeof window.showPopup === "function") {
          window.showPopup(target, pos);
        }
      }, 300);
    }
  } catch (err) {
    console.error("focusMapOnLocation error:", err);
  }
}
