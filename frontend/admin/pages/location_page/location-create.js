// location-create.js
let remembered = { speciesCat: "", speciesId: "", speciesName: "", iconPath: "" };
let currentMode = "create"; // create | edit
let editingId = null;       // id ที่กำลังแก้ไข
const coordRegex = /^-?\d+\.\d{6}$/; // ตรวจพิกัดทศนิยม 6 หลัก

/* -------------------------- Utilities -------------------------- */
function hardResetSpeciesDropdown() {
  const spDD = document.getElementById("speciesDropdown");
  if (!spDD) return;
  if (typeof speciesChoices !== "undefined" && speciesChoices) {
    try { speciesChoices.destroy(); } catch (e) {}
    speciesChoices = null;
  }
  const chooseSpeciesText = window.translator?.t('modals.chooseSpecies') || 'Choose species';
  spDD.innerHTML = `<option value="" disabled selected>${chooseSpeciesText}</option>`;
  spDD.disabled = true;
  spDD.value = "";
}

function clearSpeciesState() {
  remembered = { speciesCat: "", speciesId: "", speciesName: "", iconPath: "" };
  const hidden = document.getElementById("species_id");
  if (hidden) hidden.value = "";
  const btn = document.getElementById("openSpeciesBtn");
  if (btn) {
    btn.style.display = "none";
    const selectSpeciesText = window.translator?.t('modals.selectSpecies') || 'Select species';
    btn.textContent = selectSpeciesText;
  }
  hardResetSpeciesDropdown();
}

/** อัปเดตไอคอนหัวเรื่องตามสถานะล่าสุด */
function updateHeaderIcon(catId) {
  const iconImg = document.getElementById("categoryIconPreview");
  if (!iconImg) return;

  // กรณีเป็นหมวดสัตว์
  if (animalsCategoryId && String(catId) === String(animalsCategoryId)) {
    if (remembered.iconPath) {
      iconImg.src = `${window.location.origin}/${remembered.iconPath.replace(/^\/+/, "")}`;
      iconImg.style.display = "inline-block";
      return;
    }
    if (remembered.speciesId && window.allSpecies && allSpecies.length) {
      const found = allSpecies.find(s => String(s.species_id) === String(remembered.speciesId));
      if (found && found.icon_path) {
        iconImg.src = `${window.location.origin}/${found.icon_path.replace(/^\/+/, "")}`;
        iconImg.style.display = "inline-block";
        return;
      }
    }
    iconImg.removeAttribute("src");
    iconImg.style.display = "none";
    return;
  }

  // หมวดทั่วไป
  const icon = categoryIcons[catId];
  if (icon) {
    iconImg.src = `${window.location.origin}/${icon.replace(/^\/+/, "")}`;
    iconImg.style.display = "inline-block";
  } else {
    iconImg.removeAttribute("src");
    iconImg.style.display = "none";
  }
}

/* ------------------------ Category Select ---------------------- */
document.getElementById("modalCategory").addEventListener("change", (e) => {
  const catId = e.target.value;
  const btn = document.getElementById("openSpeciesBtn");

  if (animalsCategoryId && String(catId) === String(animalsCategoryId)) {
    if (!remembered.speciesId) clearSpeciesState();
    btn.style.display = "inline-block";
    const selectedText = window.translator?.t('modals.selected', { name: remembered.speciesName }) || `Selected: ${remembered.speciesName}`;
    const selectSpeciesText = window.translator?.t('modals.selectSpecies') || 'Select species';
    btn.textContent = remembered.speciesId ? selectedText : selectSpeciesText;
  } else {
    clearSpeciesState();
  }

  updateHeaderIcon(catId);
});

/* ------------------------ Species Modal ------------------------ */
document.getElementById("openSpeciesBtn").addEventListener("click", openSpeciesModal);

async function openSpeciesModal() {
  if (!window.allSpecies || !allSpecies.length) {
    const res = await fetch(`${API_BASE_URL}/animals/species/all`);
    allSpecies = await res.json();
  }
  const cats = [...new Set(allSpecies.map((s) => s.species_category))];
  const catDD = document.getElementById("speciesCatDropdown");
  const spDD  = document.getElementById("speciesDropdown");

  hardResetSpeciesDropdown();
  const chooseCategoryText = window.translator?.t('modals.chooseCategory') || 'Choose category';
  catDD.innerHTML =
    `<option value="" disabled selected>${chooseCategoryText}</option>` +
    cats.map((c) => `<option value="${c}">${c}</option>`).join("");

  catDD.onchange = () => {
    const cat = catDD.value;
    if (remembered.speciesCat && cat !== remembered.speciesCat) {
      remembered.speciesId = "";
      remembered.speciesName = "";
      remembered.iconPath = "";
      document.getElementById("species_id").value = "";
      const selectSpeciesText = window.translator?.t('modals.selectSpecies') || 'Select species';
      document.getElementById("openSpeciesBtn").textContent = selectSpeciesText;
    }

    const filtered = allSpecies.filter((s) => s.species_category === cat);
    const chooseSpeciesText = window.translator?.t('modals.chooseSpecies') || 'Choose species';
    spDD.innerHTML = `<option value="" disabled selected>${chooseSpeciesText}</option>`;
    filtered.forEach((sp) => {
      const opt = document.createElement("option");
      opt.value = sp.species_id;
      opt.textContent = sp.species_name;
      opt.dataset.icon = sp.icon_path;
      spDD.appendChild(opt);
    });
    spDD.disabled = false;

    if (typeof speciesChoices !== "undefined" && speciesChoices) {
      try { speciesChoices.destroy(); } catch (e) {}
    }
    const searchPlaceholder = window.translator?.t('modals.searchSpecies') || 'Search species...';
    speciesChoices = new Choices(spDD, {
      searchEnabled: true,
      shouldSort: false,
      itemSelectText: "",
      position: "bottom",
      searchPlaceholderValue: searchPlaceholder,
    });

    if (remembered.speciesCat && cat === remembered.speciesCat && remembered.speciesId) {
      queueMicrotask(() => {
        speciesChoices
          ? speciesChoices.setChoiceByValue(String(remembered.speciesId))
          : (spDD.value = String(remembered.speciesId));
      });
    }
  };

  spDD.onchange = () => {
    const selected = allSpecies.find((s) => String(s.species_id) === spDD.value);
    if (!selected) return;

    remembered.speciesCat  = selected.species_category;
    remembered.speciesId   = selected.species_id;
    remembered.speciesName = selected.species_name;
    remembered.iconPath    = selected.icon_path || "";

    document.getElementById("species_id").value = selected.species_id;
    const selectedText = window.translator?.t('modals.selected', { name: selected.species_name }) || `Selected: ${selected.species_name}`;
    document.getElementById("openSpeciesBtn").textContent = selectedText;

    updateHeaderIcon(document.getElementById("modalCategory").value);
    closeSpeciesModal();
  };

  if (remembered.speciesCat && remembered.speciesId) {
    catDD.value = remembered.speciesCat;
    catDD.onchange();
  }
  document.getElementById("speciesModal").style.display = "flex";
}

function closeSpeciesModal() {
  document.getElementById("speciesModal").style.display = "none";
}

/* ✅ เพิ่มส่วนนี้ */
const speciesCloseBtn = document.getElementById("speciesCloseBtn");
if (speciesCloseBtn) {
  speciesCloseBtn.addEventListener("click", () => {
    closeSpeciesModal();
  });
}

const speciesModal = document.getElementById("speciesModal");
if (speciesModal) {
  speciesModal.addEventListener("click", (e) => {
    if (e.target === speciesModal) {
      closeSpeciesModal();
    }
  });
}

/* ------------------------- Modal Control ----------------------- */
const openBtn   = document.getElementById("openModalBtn");
const backdrop  = document.getElementById("locationModalBackdrop");
const closeBtn  = document.getElementById("closeModalBtn");
const createBtn = document.getElementById("createLocationBtn");

function resetLocationModal() {
  document.getElementById("modalCategory").value = "";
  document.getElementById("modalName").value = "";
  document.getElementById("modalTitle").value = "";
  document.getElementById("modalLat").value = "";
  document.getElementById("modalLng").value = "";
  document.getElementById("modalImage").value = "";

  clearSpeciesState();

  const preview    = document.getElementById("imagePreview");
  const avatarPlus = document.querySelector(".avatar-plus");
  preview.src = "";
  preview.style.display = "none";
  avatarPlus.style.display = "grid";

  const iconImg = document.getElementById("categoryIconPreview");
  iconImg.removeAttribute("src");
  iconImg.style.display = "none";
}

function openLocationModal() {
  resetLocationModal();
  currentMode = "create";
  editingId   = null;
  
  // อัปเดทข้อความปุ่มและ DOM elements
  updateModalTexts();
  
  backdrop.classList.add("show");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  snapshotFormState();
  setTimeout(() => document.getElementById("modalCategory").focus(), 0);
}

// ⭐ ฟังก์ชันอัปเดทข้อความทั้งหมดใน Modal
function updateModalTexts() {
  // อัปเดท DOM elements ด้วย translator
  if (window.translator) {
    window.translator.updateDOM();
  }
  
  // อัปเดทปุ่ม Create/Update
  const createBtnText = currentMode === "create" 
    ? (window.translator?.t('common.create') || 'Create')
    : (window.translator?.t('common.update') || 'Update');
  document.getElementById("createLocationBtn").textContent = createBtnText;
  
  // อัปเดทชื่อหัวข้อ Modal
  const titleElement = document.querySelector('#createLocationTitle span');
  if (titleElement) {
    const titleText = currentMode === "create"
      ? (window.translator?.t('locationCreate.title') || 'Create Location')
      : (window.translator?.t('locations.editLocation') || 'Edit Location');
    titleElement.textContent = titleText;
  }
  
  // แปลชื่อ category options
  translateCategoryOptions();
  
  // อัปเดทปุ่ม species ถ้ามี
  const speciesBtn = document.getElementById("openSpeciesBtn");
  if (speciesBtn && speciesBtn.style.display !== "none") {
    if (remembered.speciesId && remembered.speciesName) {
      const selectedText = window.translator?.t('modals.selected', { name: remembered.speciesName }) || `Selected: ${remembered.speciesName}`;
      speciesBtn.textContent = selectedText;
    } else {
      const selectSpeciesText = window.translator?.t('modals.selectSpecies') || 'Select species';
      speciesBtn.textContent = selectSpeciesText;
    }
  }
}

// ⭐ ฟังก์ชันแปลชื่อ category ใน dropdown
function translateCategoryOptions() {
  const select = document.getElementById("modalCategory");
  if (!select) return;
  
  // แปล option แรก (Select your category)
  const firstOption = select.querySelector('option[value=""]');
  if (firstOption) {
    const selectCategoryText = window.translator?.t('locations.selectCategory') || 'Select your category';
    firstOption.textContent = selectCategoryText;
  }
  
  // แปล category options อื่นๆ
  const options = select.querySelectorAll('option:not([value=""])');
  options.forEach(option => {
    const categoryId = option.value;
    const categoryName = categoryNamesById[categoryId];
    if (categoryName) {
      const translatedName = translateCategoryName(categoryName);
      option.textContent = translatedName;
    }
  });
}

// ⭐ Helper function: แปลชื่อ category
function translateCategoryName(categoryName) {
  const name = String(categoryName).toLowerCase().trim();
  
  // แมปชื่อ category กับ translation keys
  const mapping = {
    'bus stop': 'locations.busStop',
    'busstop': 'locations.busStop',
    'store': 'locations.store',
    'toilet': 'locations.toilet',
    'first aid': 'locations.firstAid',
    'first aid room': 'locations.firstAid',
    'firstaid': 'locations.firstAid',
    'landmark': 'locations.landmark',
    'animal': 'locations.animals',
    'animals': 'locations.animals'
  };
  
  // ค้นหาคีย์ที่ตรงกัน
  for (const [key, value] of Object.entries(mapping)) {
    if (name.includes(key)) {
      return window.translator?.t(value) || categoryName;
    }
  }
  
  // ถ้าไม่เจอ ใช้ชื่อเดิม
  return categoryName;
}

async function editLocation(id) {
  currentMode = "edit";
  editingId   = id;

  const res = await fetch(`${API_BASE_URL}/locations/${id}`);
  const loc = await res.json();

  document.getElementById("modalCategory").value = loc.category_id;
  document.getElementById("modalName").value     = loc.locations_name;
  document.getElementById("modalTitle").value    = loc.locations_title;
  document.getElementById("modalLat").value      = loc.coordinates_lat;
  document.getElementById("modalLng").value      = loc.coordinates_long;

  clearSpeciesState();
  if (animalsCategoryId && String(loc.category_id) === String(animalsCategoryId)) {
    const btn = document.getElementById("openSpeciesBtn");
    btn.style.display = "inline-block";
    if (loc.species_id) {
      if (!window.allSpecies || !allSpecies.length) {
        const sres = await fetch(`${API_BASE_URL}/animals/species/all`);
        allSpecies = await sres.json();
      }
      const found = allSpecies.find((s) => String(s.species_id) === String(loc.species_id));
      if (found) {
        remembered = {
          speciesCat: found.species_category,
          speciesId:  found.species_id,
          speciesName: found.species_name,
          iconPath:    found.icon_path || ""
        };
        document.getElementById("species_id").value = found.species_id;
        const selectedText = window.translator?.t('modals.selected', { name: found.species_name }) || `Selected: ${found.species_name}`;
        btn.textContent = selectedText;
      } else {
        const selectSpeciesText = window.translator?.t('modals.selectSpecies') || 'Select species';
        btn.textContent = selectSpeciesText;
      }
    } else {
      const selectSpeciesText = window.translator?.t('modals.selectSpecies') || 'Select species';
      btn.textContent = selectSpeciesText;
    }
  }

  updateHeaderIcon(loc.category_id);

  const preview = document.getElementById("imagePreview");
  if (loc.locations_image) {
    preview.src = `${window.location.origin}/${loc.locations_image.replace(/^\/+/, "")}`;
    preview.style.display = "block";
    document.querySelector(".avatar-plus").style.display = "none";
  } else {
    preview.src = "";
    preview.style.display = "none";
    document.querySelector(".avatar-plus").style.display = "grid";
  }

  // อัปเดทข้อความทั้งหมด
  updateModalTexts();
  
  backdrop.classList.add("show");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  snapshotFormState();
}

function reallyCloseModal() {
  backdrop.classList.remove("show");
  backdrop.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  clearSpeciesState();
  const iconImg = document.getElementById("categoryIconPreview");
  iconImg.removeAttribute("src");
  iconImg.style.display = "none";
}

/* -------------------------- Image Upload ----------------------- */
const imageInput = document.getElementById("modalImage");
const previewImg = document.getElementById("imagePreview");
const avatarPlus = document.querySelector(".avatar-plus");
imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.src = e.target.result;
      previewImg.style.display = "block";
      avatarPlus.style.display = "none";
    };
    reader.readAsDataURL(file);
  } else {
    previewImg.style.display = "none";
    avatarPlus.style.display = "grid";
  }
});

/* ------------------------ Create / Update ---------------------- */
createBtn.addEventListener("click", async () => {
  // ⭐ รอให้ translator พร้อมก่อน
  if (window.translator) {
    try {
      await window.translator.waitUntilReady();
    } catch (err) {
      console.warn('⚠️ Translator not ready:', err);
    }
  }

  const cat       = document.getElementById("modalCategory").value;
  const name      = document.getElementById("modalName").value.trim();
  const title     = document.getElementById("modalTitle").value.trim();
  const lat       = document.getElementById("modalLat").value.trim();
  const lng       = document.getElementById("modalLng").value.trim();
  const speciesId = document.getElementById("species_id").value;
  const imageFile = document.getElementById("modalImage").files[0];

  if (!cat || !name || !title || !lat || !lng || (currentMode === "create" && !imageFile)) {
    const warningTitle = window.translator?.t('common.warning') || 'Something went wrong';
    const warningText = window.translator?.t('validation.requiredField') || 'Please complete all required fields';
    const okText = window.translator?.t('common.confirm') || 'OK';
    
    return Swal.fire({
      icon: "warning",
      title: warningTitle,
      text: warningText,
      confirmButtonText: okText,
      customClass: {
        popup: "swal-incomplete-popup",
        title: "swal-incomplete-title",
        htmlContainer: "swal-incomplete-text",
        confirmButton: "swal-incomplete-button",
      },
    });
  }

  if (animalsCategoryId && String(cat) === String(animalsCategoryId) && !speciesId) {
    const warningTitle = window.translator?.t('common.warning') || 'Species required';
    const warningText = window.translator?.t('modals.selectSpecies') || 'Please select a species before creating this location.';
    const okText = window.translator?.t('common.confirm') || 'OK';
    
    return Swal.fire({
      icon: "warning",
      title: warningTitle,
      text: warningText,
      confirmButtonText: okText,
      customClass: {
        popup: "swal-incomplete-popup",
        title: "swal-incomplete-title",
        htmlContainer: "swal-incomplete-text",
        confirmButton: "swal-incomplete-button",
      },
    });
  }

  if (!coordRegex.test(lat) || !coordRegex.test(lng)) {
    const errorTitle = window.translator?.t('common.error') || 'Invalid coordinates';
    const errorText = window.translator?.t('validation.invalidCoordinates') || 'Latitude and Longitude must have 6 decimal places (e.g. 16.472501).';
    const okText = window.translator?.t('common.confirm') || 'OK';
    
    return Swal.fire({
      icon: "error",
      title: errorTitle,
      text: errorText,
      confirmButtonText: okText,
      customClass: {
        popup: "swal-incomplete-popup",
        title: "swal-incomplete-title",
        htmlContainer: "swal-incomplete-text",
        confirmButton: "swal-incomplete-button",
      },
    });
  }

  const role = sessionStorage.getItem("role");
  if (!role) {
    const errorTitle = window.translator?.t('common.error') || 'Missing role';
    const errorText = window.translator?.t('locations.missingRole') || 'You are not authorized to perform this action.';
    const okText = window.translator?.t('common.confirm') || 'OK';
    
    return Swal.fire({
      icon: "error",
      title: errorTitle,
      text: errorText,
      confirmButtonText: okText,
      customClass: {
        popup: "swal-error-popup",
        title: "swal-error-title",
        htmlContainer: "swal-error-text",
        confirmButton: "swal-error-button",
      },
    });
  }

  const confirmTitle = currentMode === "create" 
    ? (window.translator?.t('locationCreate.confirmCreate') || 'Confirm create?')
    : (window.translator?.t('locationCreate.confirmUpdate') || 'Confirm update?');
  const confirmText = currentMode === "create"
    ? (window.translator?.t('locationCreate.confirmCreateText') || 'Are you sure you want to create this location?')
    : (window.translator?.t('locationCreate.confirmUpdateText') || 'Are you sure you want to update this location?');
  const yesText = window.translator?.t('common.confirm') || 'Yes, confirm';
  const cancelText = window.translator?.t('common.cancel') || 'Cancel';

  Swal.fire({
    title: confirmTitle,
    text: confirmText,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: yesText,
    cancelButtonText: cancelText,
    confirmButtonColor: "#768e3e",
    cancelButtonColor: "#aaa",
    customClass: {
      popup: "custom-logout-popup",
      title: "custom-logout-title",
      confirmButton: "custom-logout-confirm",
      cancelButton: "custom-logout-cancel",
      htmlContainer: "custom-logout-text",
    },
  }).then(async (result) => {
    if (!result.isConfirmed) return;

    const fd = new FormData();
    fd.append("category_id", cat);
    fd.append("locations_name", name);
    fd.append("locations_title", title);
    fd.append("coordinates_lat", lat);
    fd.append("coordinates_long", lng);
    if (speciesId) fd.append("species_id", speciesId);
    if (imageFile) fd.append("locations_image", imageFile);

    try {
      let res;
      if (currentMode === "create") {
        res = await fetch(`${API_BASE_URL}/locations`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: fd,
        });
      } else if (currentMode === "edit" && editingId) {
        res = await fetch(`${API_BASE_URL}/locations/${editingId}`, {
          method: "PATCH",
          headers: getAuthHeaders(),
          body: fd,
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Request failed");

      const successTitle = currentMode === "create" 
        ? (window.translator?.t('locationCreate.created') || 'Created!')
        : (window.translator?.t('locations.updated') || 'Updated!');
      const successText = currentMode === "create"
        ? (window.translator?.t('locationCreate.success') || 'Location created successfully.')
        : (window.translator?.t('locations.updateSuccess') || 'Location updated successfully.');
      const okText = window.translator?.t('common.confirm') || 'OK';

      Swal.fire({
        icon: "success",
        title: successTitle,
        text: successText,
        confirmButtonText: okText,
        customClass: {
          popup: "swal-success-popup",
          title: "swal-success-title",
          htmlContainer: "swal-success-text",
          confirmButton: "swal-success-button",
        },
      }).then(() => {
        reallyCloseModal();
        if (typeof loadLocationsAndRender === "function") loadLocationsAndRender();
      });
    } catch (err) {
      const errorTitle = window.translator?.t('common.error') || 'Error';
      const okText = window.translator?.t('common.confirm') || 'OK';
      
      Swal.fire({
        icon: "error",
        title: errorTitle,
        text: err.message,
        confirmButtonText: okText,
        customClass: {
          popup: "swal-error-popup",
          title: "swal-error-title",
          htmlContainer: "swal-error-text",
          confirmButton: "swal-error-button",
        },
      });
    }
  });
});

/* ------------------------- Dirty State ------------------------- */
let initialFormState = null;
let isDirty = false;

function getCurrentFormState() {
  return {
    cat:   document.getElementById("modalCategory").value,
    name:  document.getElementById("modalName").value.trim(),
    title: document.getElementById("modalTitle").value.trim(),
    lat:   document.getElementById("modalLat").value.trim(),
    lng:   document.getElementById("modalLng").value.trim(),
    speciesId: document.getElementById("species_id").value,
    image: document.getElementById("modalImage").files[0]
      ? "new"
      : document.getElementById("imagePreview").src || "",
  };
}

function snapshotFormState() {
  initialFormState = getCurrentFormState();
  isDirty = false;
}

function checkDirty() {
  const now = getCurrentFormState();
  isDirty = JSON.stringify(now) !== JSON.stringify(initialFormState);
}

// ปุ่ม back/close ให้เตือนเฉพาะเมื่อ dirty
async function handleBack() {
  checkDirty();
  if (!isDirty) {
    reallyCloseModal();
    return;
  }

  // ⭐ รอให้ translator พร้อมก่อน
  if (window.translator) {
    try {
      await window.translator.waitUntilReady();
    } catch (err) {
      console.warn('⚠️ Translator not ready:', err);
    }
  }

  const confirmTitle = window.translator?.t('locationCreate.unsavedChanges') || 'Are you sure?';
  const confirmText = window.translator?.t('locationCreate.unsavedChangesText') || 'You have unsaved changes. Do you want to go back?';
  const yesText = window.translator?.t('locationCreate.yesGoBack') || 'Yes, go back';
  const cancelText = window.translator?.t('common.cancel') || 'Cancel';

  Swal.fire({
    title: confirmTitle,
    text: confirmText,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#768e3e",
    cancelButtonColor: "#aaa",
    confirmButtonText: yesText,
    cancelButtonText: cancelText,
    customClass: {
      popup: "custom-logout-popup",
      title: "custom-logout-title",
      confirmButton: "custom-logout-confirm",
      cancelButton: "custom-logout-cancel",
      htmlContainer: "custom-logout-text",
    },
  }).then((r) => { 
    if (r.isConfirmed) {
      reallyCloseModal();
    }
  });
}

// bind event listeners
openBtn.addEventListener("click", openLocationModal);
closeBtn.addEventListener("click", handleBack);
backdrop.addEventListener("click", (e) => { 
  if (e.target === backdrop) handleBack(); 
});

["input", "change"].forEach((evt) => {
  document.querySelectorAll(
    "#modalCategory, #modalName, #modalTitle, #modalLat, #modalLng, #modalImage"
  ).forEach((el) => el.addEventListener(evt, checkDirty));
});

/* ⭐ ฟังการเปลี่ยนภาษา */
if (window.translator) {
  // รอให้ translator พร้อม
  window.translator.waitUntilReady().then(() => {
    // อัปเดท DOM ครั้งแรก
    updateModalTexts();
    
    // Subscribe เพื่อรับการอัปเดทเมื่อเปลี่ยนภาษา
    window.translator.subscribe((lang) => {
      console.log('🌐 Language changed in location-create:', lang);
      updateModalTexts();
    });
  }).catch(err => {
    console.warn('⚠️ Translator initialization failed:', err);
  });
}