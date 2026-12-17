
const ADMIN_USERS_API = "http://localhost:5000/api/admin/users";

const usersList = document.getElementById("usersList");
const searchInput = document.getElementById("userSearch");
const logoutBtn = document.getElementById("adminLogoutBtn");

let allUsers = [];

async function loadUsers() {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(ADMIN_USERS_API, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load users.");
        }

        allUsers = data.users || [];
        renderUsers(allUsers);

    } catch (error) {
        usersList.textContent = error.message;
    }
}

function renderUsers(users) {
    if (users.length === 0) {
        usersList.innerHTML = "<p>No users found.</p>";
        return;
    }

    usersList.innerHTML = users.map(user => `
        <div class="card">
            <h3>${escapeHTML(user.firstName)} ${escapeHTML(user.lastName)}</h3>

            <p><strong>Role:</strong> ${escapeHTML(user.role)}</p>
            <p><strong>Email:</strong> ${escapeHTML(user.email || "Not provided")}</p>
            <p><strong>Mobile:</strong> ${escapeHTML(user.mobile || "Not provided")}</p>
            <p><strong>Status:</strong> ${user.isActive ? "Active" : "Inactive"}</p>

            <button onclick="viewUserDetails('${user._id}')">
                View Details
            </button>

            <button onclick="toggleUserStatus('${user._id}', ${!user.isActive})">
                ${user.isActive ? "Deactivate" : "Activate"}
            </button>
        </div>
    `).join("");
}

function viewUserDetails(userId) {
    const user = allUsers.find(item => item._id === userId);

    if (!user) {
        alert("User details not found.");
        return;
    }

    const modal = document.getElementById("userDetailsModal");
    const content = document.getElementById("userDetailsContent");

    content.innerHTML = `
        <p><strong>Full Name:</strong> ${escapeHTML(user.firstName)} ${escapeHTML(user.lastName)}</p>
        <p><strong>Role:</strong> ${escapeHTML(user.role)}</p>
        <p><strong>Email:</strong> ${escapeHTML(user.email || "Not provided")}</p>
        <p><strong>Mobile:</strong> ${escapeHTML(user.mobile || "Not provided")}</p>
        <p><strong>City:</strong> ${escapeHTML(user.city || "Not provided")}</p>
        <p><strong>Area:</strong> ${escapeHTML(user.area || "Not provided")}</p>
        <p><strong>Address:</strong> ${escapeHTML(user.address || "Not provided")}</p>
        <p><strong>Service:</strong> ${escapeHTML(user.service || "N/A")}</p>
        <p><strong>Experience:</strong> ${escapeHTML(user.experience ?? "N/A")}</p>
        <p><strong>About:</strong> ${escapeHTML(user.about || "Not provided")}</p>
        <p><strong>Account Status:</strong> ${user.isActive ? "Active" : "Inactive"}</p>
        <p><strong>Availability:</strong> ${user.isAvailable ? "Available" : "Not Available"}</p>
        <p><strong>Work Photos:</strong> ${user.workPhotos?.length || 0}</p>
    `;

    modal.classList.add("active");
}

// Close Modal
document.getElementById("closeUserModal").addEventListener("click", () => {
    document.getElementById("userDetailsModal").classList.remove("active");
});

// Close when clicking outside the card
document.getElementById("userDetailsModal").addEventListener("click", (event) => {
    if (event.target.id === "userDetailsModal") {
        event.target.classList.remove("active");
    }
});

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function toggleUserStatus(userId, isActive) {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(
            `${ADMIN_USERS_API}/${userId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ isActive })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update user.");
        }

        alert(data.message || "User status updated.");
        await loadUsers();

    } catch (error) {
        alert(error.message);
    }
}

searchInput.addEventListener("input", () => {
    const search = searchInput.value.toLowerCase();

    const filteredUsers = allUsers.filter(user => {
        const name = `${user.firstName} ${user.lastName}`.toLowerCase();

        return (
            name.includes(search) ||
            (user.email || "").toLowerCase().includes(search) ||
            (user.mobile || "").includes(search)
        );
    });

    renderUsers(filteredUsers);
});

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("kaamsetuToken");
    localStorage.removeItem("kaamsetuUser");
    window.location.href = "admin-login.html";
});

loadUsers();
