
document.addEventListener("DOMContentLoaded", () => {

    const adminLoginForm = document.getElementById("adminLoginForm");
    const adminEmail = document.getElementById("adminEmail");
    const adminPassword = document.getElementById("adminPassword");
    const adminLoginMessage = document.getElementById("adminLoginMessage");
    const adminLoginButton = document.getElementById("adminLoginButton");

    adminLoginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = adminEmail.value.trim().toLowerCase();
        const password = adminPassword.value;

        adminLoginMessage.textContent = "";

        if (!email.endsWith("@kaamsetu.com")) {
            adminLoginMessage.textContent =
                "Please use your official KaamSetu admin email.";
            return;
        }

        try {
            adminLoginButton.disabled = true;
            adminLoginButton.textContent = "Logging in...";

            const response = await fetch(
                "http://localhost:5000/api/auth/admin-login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Admin login failed.");
            }

            localStorage.setItem("kaamsetuToken", data.token);
            localStorage.setItem(
                "kaamsetuUser",
                JSON.stringify(data.user)
            );

            adminLoginMessage.textContent = "Login successful!";

            window.location.href = "admin-dashboard.html";

        } catch (error) {
            adminLoginMessage.textContent = error.message;
        } finally {
            adminLoginButton.disabled = false;
            adminLoginButton.textContent = "Login as Admin";
        }
    });

});
