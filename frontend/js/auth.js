
const API_URL = "http://localhost:5000/api/auth";

// Check login and role
function checkAuth(requiredRole) {
    const token = localStorage.getItem("kaamsetuToken");
    const userData = localStorage.getItem("kaamsetuUser");

    if (!token || !userData) {
        window.location.href = "login.html";
        return false;
    }

    try {
        const user = JSON.parse(userData);

        if (user.role !== requiredRole) {
            window.location.href =
                user.role === "customer"
                    ? "customer-dashboard.html"
                    : "provider-dashboard.html";

            return false;
        }

        return true;

    } catch (error) {
        logout();
        return false;
    }
}

// Logout function
function logout() {
    localStorage.removeItem("kaamsetuToken");
    localStorage.removeItem("kaamsetuUser");

    window.location.href = "login.html";
}
