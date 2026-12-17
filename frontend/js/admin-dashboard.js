
document.addEventListener("DOMContentLoaded", async () => {

    const token = localStorage.getItem("kaamsetuToken");

    const adminMessage = document.getElementById("adminMessage");
    const logoutBtn = document.getElementById("adminLogoutBtn");

    // Logout
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("kaamsetuToken");
        localStorage.removeItem("kaamsetuUser");

        window.location.href = "login.html";
    });

    // Verify Admin and Load Statistics
    try {

        const response = await fetch(
            "http://localhost:5000/api/admin/stats",
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load admin data.");
        }

        // Display actual database counts
        document.getElementById("totalUsers").textContent =
            data.stats.totalUsers;

        document.getElementById("totalProviders").textContent =
            data.stats.totalProviders;

        document.getElementById("totalServices").textContent =
            data.stats.totalServices;

        document.getElementById("totalBookings").textContent =
            data.stats.totalBookings;

        adminMessage.textContent =
            "Admin dashboard connected successfully!";

    } catch (error) {

        adminMessage.textContent = error.message;

        console.error("Admin Dashboard Error:", error);
    }

});
