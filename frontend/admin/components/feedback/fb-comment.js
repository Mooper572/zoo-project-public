function initFeedbackModal() {
  const fbModal = document.getElementById("fbModalBackdrop");
  const closeFbModal = document.getElementById("closeFbModal");
  const fbList = document.getElementById("fbList");

  if (!fbModal || !closeFbModal || !fbList) {
    console.warn("⚠️ FB Modal not found in DOM yet");
    return;
  }

  let allFeedback = [];

  /** =========================
   * ⭐ Subscribe to language changes
   * ========================= */
  if (window.translator) {
    window.translator.subscribe((lang) => {
      console.log("🌐 Language changed in feedback modal:", lang);
      updateFeedbackUI();
    });
  }

  /** =========================
   * ⭐ Update all UI text based on current language
   * ========================= */
  function updateFeedbackUI() {
    if (!window.translator) return;

    // Update DOM elements with data-i18n
    window.translator.updateDOM();

    // Re-render stats and counts with translated text
    renderStats();
    renderFilterCounts();
    
    // Re-render list if modal is open
    if (fbModal.style.display === "flex") {
      const activeStar = document.querySelector(".fb-btn.active")?.dataset.star || "all";
      if (activeStar === "all") {
        renderList(allFeedback);
      } else {
        renderList(allFeedback.filter((f) => f.rating == activeStar));
      }
    }
  }

  /** =========================
   * LOAD FEEDBACK
   * ========================= */
  window.loadFeedbackData = async function () {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/feedback");
      const json = await res.json();

      allFeedback = json.data || [];

      renderStats();
      renderFilterCounts();
      renderList(allFeedback);
    } catch (err) {
      console.error("❌ Error loading feedback:", err);
    }
  };

  /** =========================
   * ⭐ Render AVG + Bars (SVG Stars)
   * ========================= */
  function renderStats() {
    const total = allFeedback.length;
    const sum = allFeedback.reduce((acc, f) => acc + f.rating, 0);
    const avg = total ? (sum / total).toFixed(1) : "0.0";

    document.getElementById("fb-avgRating").innerText = avg;
    
    // ⭐ Translate "Based on X reviews"
    const reviewsText = window.translator
      ? window.translator.t("feedback.basedOnReviews", { count: total })
      : `Based on ${total} reviews`;
    document.getElementById("fb-totalReviews").innerText = reviewsText;

    const starSVG = `/frontend/public/image/star.svg`;

    const full = Math.floor(avg);
    const hasHalf = avg - full >= 0.5;
    const empty = 5 - full - (hasHalf ? 1 : 0);

    let starHTML = "";

    for (let i = 0; i < full; i++) {
      starHTML += `
        <div class="star-wrapper">
          <img src="${starSVG}" class="star-full" />
        </div>`;
    }

    if (hasHalf) {
      starHTML += `
        <div class="star-wrapper">
          <img src="${starSVG}" class="star-half-left" />
          <img src="${starSVG}" class="star-half-right" />
        </div>`;
    }

    for (let i = 0; i < empty; i++) {
      starHTML += `
        <div class="star-wrapper">
          <img src="${starSVG}" class="star-empty" />
        </div>`;
    }

    document.getElementById("fb-avgStars").innerHTML = starHTML;

    const count = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    allFeedback.forEach((f) => count[f.rating]++);

    for (let i = 1; i <= 5; i++) {
      const bar = document.getElementById("fb-bar" + i);
      if (!bar) continue;

      const percent = total ? (count[i] / total) * 100 : 0;

      bar.innerHTML = `
        <div class="gray-bar"></div>
        <div class="green-bar" style="width:${percent}%"></div>`;
    }
  }

  /** =========================
   * ⭐ Add count to filter buttons
   * ========================= */
  function renderFilterCounts() {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    allFeedback.forEach((f) => counts[f.rating]++);

    document.querySelectorAll(".fb-btn").forEach((btn) => {
      const star = btn.dataset.star;
      if (star !== "all") {
        // ⭐ Translate star count text
        const starText = window.translator
          ? window.translator.t("feedback.starCount", { star, count: counts[star] })
          : `${star} Star (${counts[star]})`;
        btn.innerHTML = starText;
      }
    });
  }

  /** =========================
   * ⭐ Format Date (DD/MM/YYYY or based on language)
   * ========================= */
  function formatDate(ts) {
    if (!ts) return "";
    const d = new Date(ts);

    // Use translator's formatDate if available
    if (window.translator && typeof window.translator.formatDate === "function") {
      return window.translator.formatDate(ts, "short");
    }

    // Fallback to DD-MM-YYYY format
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}-${month}-${year}`;
  }

  /** =========================
   * ⭐ Render Review Items
   * ========================= */
  function renderList(list) {
    fbList.innerHTML = "";

    if (list.length === 0) {
      // ⭐ Translate "No reviews yet"
      const noReviewsText = window.translator
        ? window.translator.t("feedback.noReviews")
        : "No reviews yet";
      
      fbList.innerHTML =
        `<p style="text-align:center;color:#999;padding:20px;">${noReviewsText}</p>`;
      return;
    }

    list.forEach((f) => {
      const avatarSrc =
        f.avatar_url && f.avatar_url.trim() !== ""
          ? f.avatar_url
          : "/frontend/public/image/user-icon.png";

      fbList.innerHTML += `
        <div class="item">
          <div class="avatar">
            <img src="${avatarSrc}" alt="avatar"/>
          </div>

          <div class="content">
            <div class="header-row">
              <div class="name">${f.fullname}</div>
              <div class="time">${formatDate(f.created_at)}</div>
            </div>

            <div class="rating">
              ${"★".repeat(f.rating)}${"☆".repeat(5 - f.rating)}
              <span class="rating-num">(${f.rating}.0)</span>
            </div>

            <p class="message">${f.message || ""}</p>
          </div>
        </div>
      `;
    });
  }

  /** =========================
   * ⭐ Filter Buttons
   * ========================= */
  document.querySelectorAll(".fb-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".fb-btn").forEach((b) =>
        b.classList.remove("active")
      );
      btn.classList.add("active");

      const star = btn.dataset.star;
      if (star === "all") renderList(allFeedback);
      else renderList(allFeedback.filter((f) => f.rating == star));
    });
  });

  /** =========================
   * Close Modal
   * ========================= */
  closeFbModal.addEventListener("click", () => {
    fbModal.style.display = "none";
  });

  /** =========================
   * Open Modal + Load Data
   * ========================= */
  window.openFeedbackModal = function () {
    fbModal.style.display = "flex";
    loadFeedbackData();
  };

  // ⭐ Initial translation update
  if (window.translator && window.translator.isInitialized()) {
    updateFeedbackUI();
  }
}