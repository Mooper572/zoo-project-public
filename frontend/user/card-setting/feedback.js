/* ⭐ Rating Logic */
let selectedRating = 0;

function initRating() {
  const stars = document.querySelectorAll(".star");

  stars.forEach((star) => {
    star.addEventListener("click", () => {
      selectedRating = parseInt(star.dataset.value);

      stars.forEach((s) => s.classList.remove("selected"));

      for (let i = 0; i < selectedRating; i++) {
        stars[i].classList.add("selected");
      }
    });
  });
}

/* ⭐ Custom SweetAlert (แยก title/text) */
const zooAlert = ({ title = "", text = "", icon = "warning" }) => {
  return Swal.fire({
    title,
    text,
    icon,
    confirmButtonText: translate("confirm") || "OK",
    confirmButtonColor: "#768e3e",
    customClass: {
      popup: "custom-popup",
      title: "custom-title",
      confirmButton: "custom-confirm",
      htmlContainer: "custom-text",
    },
  });
};

/* ⭐ Submit Form */
function initSubmit() {
  const form = document.getElementById("feedbackForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullnameValue = fullname.value.trim();
    const emailValue = email.value.trim();
    const messageValue = message.value.trim();

    // ⭐ ตรวจสอบ rating
    if (selectedRating === 0) {
      zooAlert({
        title: translate("rating_required") || "Rating required",
        text: translate("rating_required_text") || "Please rate your experience.",
        icon: "warning",
      });
      return;
    }

    // ⭐ ตรวจสอบชื่อ
    if (fullnameValue === "") {
      zooAlert({
        title: translate("fullname_required") || "Full name required",
        text: translate("fullname_required_text") || "Please enter your full name.",
        icon: "warning",
      });
      return;
    }

    // ⭐ ตรวจสอบ email
    if (emailValue === "") {
      zooAlert({
        title: translate("email_required") || "Email required",
        text: translate("email_required_text") || "Please enter your email.",
        icon: "warning",
      });
      return;
    }

    // ⭐ ตรวจ format email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailValue)) {
      zooAlert({
        title: translate("invalid_email") || "Invalid email",
        text: translate("invalid_email_text") || "Please enter a valid email format.",
        icon: "warning",
      });
      return;
    }

    // ⭐ ตรวจสอบข้อความ
    if (messageValue === "") {
      zooAlert({
        title: translate("message_required") || "Message required",
        text: translate("message_required_text") || "Please write your feedback.",
        icon: "warning",
      });
      return;
    }

    // ⭐ SHOW CONFIRMATION BEFORE SUBMIT
    const confirm = await Swal.fire({
      title: translate("confirm_submit") || "Are you sure?",
      text: translate("confirm_submit_text") || "Do you want to submit your feedback?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: translate("yes_submit") || "Yes, submit",
      cancelButtonText: translate("cancel") || "Cancel",
      confirmButtonColor: "#768e3e",
      cancelButtonColor: "#aaa",
      customClass: {
        popup: "custom-popup",
        title: "custom-title",
        confirmButton: "custom-confirm",
        cancelButton: "custom-cancel",
        htmlContainer: "custom-text",
      },
    });

    if (!confirm.isConfirmed) return; // ❌ ถ้า user กดยกเลิก → ไม่ submit

    // ⭐ เตรียมข้อมูลส่ง
    const data = {
      rating: selectedRating,
      fullname: fullnameValue,
      email: emailValue,
      message: messageValue,
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (result.success) {
        Swal.fire({
          title: translate("thank_you") || "Thank you!",
          text: translate("feedback_submitted") || "Your feedback has been submitted.",
          icon: "success",
          confirmButtonColor: "#768e3e",
          confirmButtonText: translate("confirm") || "OK",
          customClass: {
            popup: "custom-popup",
            title: "custom-title",
            confirmButton: "custom-confirm",
            htmlContainer: "custom-text",
          },
        }).then(() => {
          // ⭐ ปิด slide กลับหน้า Settings
          if (typeof closeFeedbackSlide === "function") {
            closeFeedbackSlide();
          }
        });

        form.reset();
        selectedRating = 0;

        document.querySelectorAll(".star").forEach((s) => {
          s.classList.remove("selected");
        });
      } else {
        zooAlert({
          title: translate("error") || "Error",
          text: translate("try_again_later") || "Please try again later.",
          icon: "error",
        });
      }
    } catch (err) {
      zooAlert({
        title: translate("connection_error") || "Connection error",
        text: translate("connection_error_text") || "Failed to connect to server.",
        icon: "error",
      });
    }
  });
}

/* ⭐ Initialize */
document.addEventListener("DOMContentLoaded", () => {
  initRating();
  initSubmit();
});