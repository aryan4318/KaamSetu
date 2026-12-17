
const signupForm = document.getElementById("signupForm");

const signupMessage = document.getElementById("signupMessage");
const signupButton = document.getElementById("signupButton");

const API_URL = "http://localhost:5000/api/auth/register";

// Customer / Provider selection
const customerRadio = document.getElementById("r-c");
const providerRadio = document.getElementById("r-p");

const experienceInput = document.getElementById("experience");
const cityInput = document.getElementById("providerCity");
const serviceInput = document.getElementById("service");

// Update required fields according to role
function updateRoleFields() {
  const isProvider = providerRadio.checked;

  experienceInput.required = isProvider;
  cityInput.required = isProvider;
}

customerRadio.addEventListener("change", updateRoleFields);
providerRadio.addEventListener("change", updateRoleFields);

updateRoleFields();

// Signup form submission
signupForm.addEventListener("submit", async function (event) {

  event.preventDefault();

  signupMessage.textContent = "";
  signupButton.disabled = true;
  signupButton.textContent = "Creating account...";

  const role = providerRadio.checked ? "provider" : "customer";

  // Collect form data
  const userData = {
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    mobile: document.getElementById("mobile").value.trim(),
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value,
    role: role
  };

  // Add role-specific details
  if (role === "customer") {
    userData.area = document.getElementById("area").value.trim();
  }

  if (role === "provider") {
    userData.service = serviceInput.value;
    userData.experience = Number(experienceInput.value);
    userData.city = cityInput.value.trim();
  }

  try {

    const response = await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify(userData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Registration failed.");
    }

    signupMessage.textContent =
      "Registration successful! Redirecting to login...";

    signupMessage.style.color = "green";

    signupForm.reset();
    updateRoleFields();

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);

  } catch (error) {

    signupMessage.textContent = error.message;
    signupMessage.style.color = "red";

    console.error("Signup Error:", error);

  } finally {

    signupButton.disabled = false;
    signupButton.textContent = "Create account";

  }

});
