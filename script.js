const SUPABASE_URL = "https://dmdkepfqaylmouyxocvi.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_YPO2XjWYb_5wFJqnL2QUtw_aC48LkIS";

const form = document.getElementById("registrationForm");
const fullNameInput = document.getElementById("fullName");
const indexInput = document.getElementById("studentIndex");
const programInput = document.getElementById("program");
const submitButton = document.getElementById("submitButton");
const messageBox = document.getElementById("formMessage");

document.getElementById("year").textContent = new Date().getFullYear();

function showMessage(message, type) {
  messageBox.textContent = message;
  messageBox.className = `message show ${type}`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  messageBox.className = "message";

  const fullName = fullNameInput.value.trim().replace(/\s+/g, " ");
  const studentIndex = indexInput.value.trim();
  const program = programInput.value;

  if (fullName.length < 3) {
    showMessage("Please enter your full name.", "error");
    fullNameInput.focus();
    return;
  }
  if (!studentIndex) {
    showMessage("Please enter your student index.", "error");
    indexInput.focus();
    return;
  }
  if (!program) {
    showMessage("Please select your program.", "error");
    programInput.focus();
    return;
  }

  submitButton.disabled = true;
  submitButton.querySelector(".button-text").textContent = "Submitting...";

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/students`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        full_name: fullName,
        student_index: studentIndex,
        program: program
      })
    });

    if (response.ok) {
      showMessage("Registration submitted successfully. Thank you!", "success");
      form.reset();
    } else {
      let details = "";
      try {
        const error = await response.json();
        details = error.message || error.details || error.hint || "";
      } catch (_) {}

      if (response.status === 409 || /duplicate|unique/i.test(details)) {
        showMessage("This student index has already been registered.", "error");
      } else if (response.status === 401 || response.status === 403) {
        showMessage("Registration is not enabled yet. Please contact the administrator.", "error");
        console.error("Supabase permission error:", details);
      } else {
        showMessage("Registration could not be submitted. Please try again later.", "error");
        console.error("Supabase error:", response.status, details);
      }
    }
  } catch (error) {
    showMessage("Connection error. Check your internet connection and try again.", "error");
    console.error(error);
  } finally {
    submitButton.disabled = false;
    submitButton.querySelector(".button-text").textContent = "Submit Registration";
  }
});
