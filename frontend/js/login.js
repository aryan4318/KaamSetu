
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

const API_URL = "http://localhost:5000/api/auth/login";

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const loginValue = document.getElementById("loginValue").value.trim();
    const password = document.getElementById("loginPassword").value;

    loginMessage.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                loginValue,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        // Save JWT token and user details
        localStorage.setItem("kaamsetuToken", data.token);
        localStorage.setItem("kaamsetuUser", JSON.stringify(data.user));

        loginMessage.textContent = "Login successful! Redirecting...";

        // Redirect according to user role
        if (data.user.role === "customer") {
            window.location.href = "customer-dashboard.html";
        } else if (data.user.role === "provider") {
            window.location.href = "provider-dashboard.html";
        } else {
            throw new Error("Invalid user role");
        }

    } catch (error) {
        loginMessage.textContent = error.message;
        loginMessage.style.color = "red";
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Log in";
    }
});
