let events = [];
let animals = [];
let currentIndex = 0;
let currentPopup = null;
let combinedList = []; // รวม events + animals

// ---------------- เช็กว่าวันนี้หรือไม่ ----------------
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

// ---------------- โหลดข้อมูลรวม ----------------
async function loadDetailsByLocation(locationId, popupRef = null) {
  try {
    currentPopup = popupRef;

    // ✅ ใช้ endpoint ใหม่ที่รวม event + animal ไว้แล้ว
    const res = await fetch(`${window.location.origin}/api/locations/${locationId}/details`);
    if (!res.ok) throw new Error("Failed to load location details");

    const data = await res.json();
    const { events: allEvents = [], animals: allAnimals = [] } = data;

    // ✅ กรองเฉพาะ Event ที่มีวันนี้ (อยู่ในช่วง start–end)
    events = allEvents.filter((ev) =>
      isTodayRange(ev.events_date_start, ev.events_date_end)
    );

    animals = allAnimals;

    // รวม → Event ก่อน Animal
    combinedList = [
      ...events.map((ev) => ({ type: "event", data: ev })),
      ...animals.map((an) => ({ type: "animal", data: an })),
    ];

    if (combinedList.length > 0) {
      currentIndex = 0;
      showDetail(currentIndex);
      toggleNavButtons();
    } else {
      // ⭐ แปลข้อความ SweetAlert
      const title = window.translator?.t("events.noDataTitle") || "No Data Found";
      const text = window.translator?.t("events.noDataText") || "This location has no events today or animals.";
      const okText = window.translator?.t("common.confirm") || "OK";

      Swal.fire({
        icon: "info",
        title: title,
        text: text,
        confirmButtonText: okText,
        confirmButtonColor: "#768e3e",
        customClass: {
          popup: "custom-logout-popup",
          title: "custom-logout-title",
          confirmButton: "custom-logout-confirm",
          cancelButton: "custom-logout-cancel",
          htmlContainer: "custom-logout-text",
        },
      });
      closeCard();
    }
  } catch (err) {
    console.error("โหลดข้อมูลไม่ได้:", err);
    
    // ⭐ แปลข้อความ SweetAlert
    const errorTitle = window.translator?.t("common.error") || "Error";
    const errorText = window.translator?.t("notifications.loadError") || "Unable to load data.";
    const closeText = window.translator?.t("common.close") || "Close";

    Swal.fire({
      icon: "error",
      title: errorTitle,
      text: errorText,
      confirmButtonText: closeText,
      confirmButtonColor: "#768e3e",
      customClass: {
        popup: "custom-logout-popup",
        title: "custom-logout-title",
        confirmButton: "custom-logout-confirm",
        cancelButton: "custom-logout-cancel",
        htmlContainer: "custom-logout-text",
      },
    });
  }
}

// ---------------- แสดงผลรวม ----------------
function showDetail(index) {
  const item = combinedList[index];
  if (!item) return;

  if (item.type === "event") {
    renderEventCard(item.data);
  } else if (item.type === "animal") {
    renderAnimalCard(item.data);
  }
}

// ---------------- ฟังก์ชันแปลงเวลา HH:mm[:ss] → hh:mm AM/PM ----------------
function formatTimeTo12Hour(timeStr) {
  if (!timeStr) return "-";
  const [hoursStr, minutesStr] = timeStr.split(":");
  let hours = parseInt(hoursStr, 10);
  const minutes = minutesStr ? minutesStr.padStart(2, "0") : "00";
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
}

// ---------------- โหลด + แสดง Event (✅ รองรับหลายรอบเวลา + แปลภาษา) ----------------
async function renderEventCard(ev) {
  const panel = document.getElementById("location-details");
  if (!panel) return;

  const html = await fetch("../../components/card/card-event.html").then((r) => r.text());
  panel.innerHTML = html;

  // ⭐ รอให้ translator พร้อม
  if (window.translator) {
    try {
      await window.translator.waitUntilReady();
      // อัปเดท DOM ที่มี data-i18n
      window.translator.updateDOM();
    } catch (err) {
      console.warn("⚠️ Translator not ready:", err);
    }
  }

  // ✅ Fixed image path
  document.getElementById("eventImage").src = ev.events_image
    ? `${window.location.origin}/${ev.events_image.replace(/^\/+/, "")}`
    : `${window.location.origin}/image/no-image.png`;

  // ✅ ป้องกันข้อมูลไม่มา
  const name = ev.events_name || "(No name)";
  const title = ev.events_title || "";
  const desc = ev.events_description || (window.translator?.t("events.noDescription") || "No description available.");
  const locationName = ev.locations_name || `Location ID: ${ev.locations_id || "-"}`;

  // ✅ ตั้งค่าข้อความลงการ์ด
  document.getElementById("eventName").textContent = name;
  document.getElementById("eventTitle").textContent = title;
  
  // ⭐ แปล "Selected:"
  const selectedPrefix = window.translator?.t("modals.selected", { name: locationName }) || `Selected: ${locationName}`;
  document.getElementById("eventLocation").textContent = selectedPrefix;
  
  document.getElementById("eventDesc").textContent = desc;

  // ✅ แสดงรอบเวลาทั้งหมด
  const timeSlotsContainer = document.getElementById("timeSlotsContainer");
  timeSlotsContainer.innerHTML = ""; // ล้างเดิม

  if (ev.time_slots && ev.time_slots.length > 0) {
    // มีรอบเวลาหลายรอบ
    ev.time_slots.forEach((slot) => {
      const timeDiv = document.createElement("div");
      timeDiv.className = "time-section";
      
      const startTime = formatTimeTo12Hour(slot.start);
      const endTime = formatTimeTo12Hour(slot.end);
      
      // ⭐ แปล "to"
      const toText = window.translator?.t("timeSlots.to") || "to";
      
      timeDiv.innerHTML = `
        <span>${startTime}</span>
        <span>${toText}</span>
        <span>${endTime}</span>
      `;
      
      timeSlotsContainer.appendChild(timeDiv);
    });
  } else {
    // ถ้าไม่มี time_slots ใช้ค่าเก่า (fallback)
    const startTime =
      ev.events_time_start && typeof ev.events_time_start === "string"
        ? formatTimeTo12Hour(ev.events_time_start)
        : "-";
    const endTime =
      ev.events_time_end && typeof ev.events_time_end === "string"
        ? formatTimeTo12Hour(ev.events_time_end)
        : "-";

    // ⭐ แปล "to"
    const toText = window.translator?.t("timeSlots.to") || "to";

    timeSlotsContainer.innerHTML = `
      <div class="time-section">
        <span>${startTime}</span>
        <span>${toText}</span>
        <span>${endTime}</span>
      </div>
    `;
  }

  // ✅ วันที่
  updateDateBadge(ev.events_date_start, ev.events_date_end);
  toggleNavButtons();
}

// ---------------- โหลด + แสดง Animal ----------------
async function renderAnimalCard(animal) {
  const panel = document.getElementById("location-details");
  if (!panel) return;

  const html = await fetch("../../components/card/card-animal.html").then((r) =>
    r.text()
  );
  panel.innerHTML = html;

  // ⭐ รอให้ translator พร้อม
  if (window.translator) {
    try {
      await window.translator.waitUntilReady();
      // อัปเดท DOM ที่มี data-i18n
      window.translator.updateDOM();
    } catch (err) {
      console.warn("⚠️ Translator not ready:", err);
    }
  }

  // ✅ Fixed image paths
  document.getElementById("animalImage").src = animal.animals_image
    ? `${window.location.origin}/${animal.animals_image.replace(/^\/+/, "")}`
    : `${window.location.origin}/image/no-image.png`;

  document.getElementById("speciesSelectedIcon").src = animal.species_icon
    ? `${window.location.origin}/${animal.species_icon.replace(/^\/+/, "")}`
    : `${window.location.origin}/icon_animal/paw-icon.svg`;

  document.getElementById("animalName").textContent =
    animal.animals_name || "Unknown";
  document.getElementById("animalTitle").textContent =
    animal.animals_title || "";
  
  // ⭐ แปล "Selected:"
  const selectedPrefix = window.translator?.t("modals.selected", { name: animal.locations_name || "Unknown" }) || `Selected: ${animal.locations_name || "Unknown"}`;
  document.getElementById("animalLocation").textContent = selectedPrefix;
  
  document.getElementById("animalDesc").textContent =
    animal.animals_desciption || "";

  toggleNavButtons();
}

// ---------------- ปุ่ม Prev/Next ----------------
function toggleNavButtons() {
  const prevBtn = document.querySelector(".btn-prev");
  const nextBtn = document.querySelector(".btn-next");

  if (!prevBtn || !nextBtn) return;

  if (combinedList.length <= 1) {
    prevBtn.style.display = "none";
    nextBtn.style.display = "none";
    return;
  }

  if (currentIndex === 0) {
    prevBtn.style.display = "none";
    nextBtn.style.display = "inline-block";
  } else if (currentIndex === combinedList.length - 1) {
    prevBtn.style.display = "inline-block";
    nextBtn.style.display = "none";
  } else {
    prevBtn.style.display = "inline-block";
    nextBtn.style.display = "inline-block";
  }
}

// ---------------- ปุ่มกด ----------------
document.addEventListener("click", (e) => {
  if (e.target.matches(".btn-prev")) {
    e.preventDefault();
    if (currentIndex > 0) {
      currentIndex--;
      showDetail(currentIndex);
    }
  }

  if (e.target.matches(".btn-next")) {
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

// ---------------- ปิดการ์ด ----------------
function closeCard() {
  const panel = document.getElementById("location-details");
  if (panel) panel.innerHTML = "";

  if (currentPopup) {
    try {
      currentPopup.setMap(null);
    } catch {}
    currentPopup = null;
  }
}

// ---------------- Badge (รองรับแปลภาษา) ----------------
function updateDateBadge(start, end) {
  const badge = document.querySelector(".date-badge");
  if (!badge) return;

  const startDate = new Date(start);
  const endDate = new Date(end || start);

  // ถ้าวันเริ่ม = วันจบ → แสดงวันเดียว
  if (startDate.getTime() === endDate.getTime()) {
    badge.textContent = formatDate(startDate);
  } else {
    badge.textContent = `${formatDate(startDate)} – ${formatDate(endDate)}`;
  }

  badge.style.color = "#eb2929";
}

// ⭐ Format Date (รองรับหลายภาษา)
function formatDate(dateInput) {
  const date = new Date(dateInput);
  const day = date.getDate();
  
  // ⭐ ใช้ locale ตามภาษาปัจจุบัน
  const locale = window.translator?.getCurrentLanguage() === "th" ? "th-TH" : "en-US";
  const month = date.toLocaleString(locale, { month: "short" });
  
  return `${day} ${month}`;
}