const PROFILE_API = "http://localhost:5000/api/profile";

// Get logged-in customer profile
async function loadCustomerProfile() {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(`${PROFILE_API}/me`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        const user = data.user;

        document.getElementById("profileDisplayName").textContent =
    `${user.firstName} ${user.lastName}`;

document.getElementById("profileAvatar").textContent =
    `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();

        document.getElementById("profileName").value =
            `${user.firstName} ${user.lastName}`;

        document.getElementById("profileMobile").value = user.mobile;
        document.getElementById("profileEmail").value = user.email;
        document.getElementById("profileCity").value = user.city || "";
        document.getElementById("profileAddress").value = user.address || "";

    } catch (error) {
        console.error("Profile Error:", error);
        alert("Unable to load profile.");
    }
}

// Update Customer Profile
document.getElementById("customerProfileForm")
    .addEventListener("submit", async function (e) {

        e.preventDefault();

        const token = localStorage.getItem("kaamsetuToken");

        const name = document.getElementById("profileName").value.trim();
        const nameParts = name.split(" ");

        const profileData = {
    firstName: nameParts[0],
    lastName: nameParts.slice(1).join(" "),
    email: document.getElementById("profileEmail").value.trim(),
    city: document.getElementById("profileCity").value.trim(),
    address: document.getElementById("profileAddress").value.trim()
};

        try {
            const response = await fetch(`${PROFILE_API}/update`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(profileData)
            });

            const data = await response.json();

            if (response.ok) {
                alert("Profile updated successfully!");
                loadCustomerProfile();
            } else {
                alert(data.message);
            }

        } catch (error) {
            console.error("Update Error:", error);
            alert("Unable to update profile.");
        }
    });

// Load profile when page opens
document.addEventListener("DOMContentLoaded", loadCustomerProfile);