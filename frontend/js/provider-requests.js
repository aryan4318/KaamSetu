
const BOOKINGS_API = "http://localhost:5000/api/bookings";

let allBookings = [];
let currentFilter = "all";

// Load Provider Requests
async function loadProviderRequests() {
    const token = localStorage.getItem("kaamsetuToken");
    const container = document.getElementById("providerRequestsList");

    try {
        const response = await fetch(`${BOOKINGS_API}/provider-requests`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            container.innerHTML = `<p class="muted">${escapeHTML(data.message || "Unable to load requests.")}</p>`;
            return;
        }

        allBookings = data.bookings || [];

        renderProviderRequests();

    } catch (error) {
        console.error("Provider Requests Error:", error);
        container.innerHTML = `<p class="muted">Unable to load booking requests.</p>`;
    }
}

// Render Requests According to Filter
function renderProviderRequests() {
    const container = document.getElementById("providerRequestsList");

    let filteredBookings = allBookings;

    if (currentFilter !== "all") {
        filteredBookings = allBookings.filter(
            booking => booking.status === currentFilter
        );
    }

    if (filteredBookings.length === 0) {
        container.innerHTML = `
            <div class="card">
                <p class="muted">No ${escapeHTML(currentFilter === "all" ? "" : currentFilter + " ")}booking requests found.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredBookings.map(booking => {
        const customer = booking.customer || {};
        const service = booking.service || {};
        const status = booking.status || "pending";

        const date = new Date(booking.bookingDate).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        const customerName =
            `${customer.firstName || ""} ${customer.lastName || ""}`.trim();

        let actions = "";

        if (status === "pending") {
            actions = `
                <div class="flex" style="margin-top:15px">
                    <button class="btn btn-ok btn-sm" style="flex:1"
                        onclick="updateBookingStatus('${booking._id}', 'accepted')">
                        Accept
                    </button>

                    <button class="btn btn-danger btn-sm" style="flex:1"
                        onclick="updateBookingStatus('${booking._id}', 'rejected')">
                        Reject
                    </button>
                </div>
            `;
        } else if (status === "accepted") {
            actions = `
                <div style="margin-top:15px">
                    <button class="btn btn-ok btn-sm" style="width:100%"
                        onclick="updateBookingStatus('${booking._id}', 'completed')">
                        Mark as Completed
                    </button>
                </div>
            `;
        }

        return `
            <article class="card">
                <div class="flex between">
                    <div>
                        <h3 style="font-size:1.05rem">
                            ${escapeHTML(customerName || "Customer")}
                        </h3>
                        <div class="muted small">
                            ${escapeHTML(customer.area || "")},
                            ${escapeHTML(customer.city || "")}
                        </div>
                    </div>

                    <span class="badge ${
                        status === "accepted" ? "b-info" :
                        status === "rejected" ? "b-off" :
                        status === "completed" ? "b-info" : "b-wait"
                    }">
                        ${escapeHTML(status.toUpperCase())}
                    </span>
                </div>

                <div class="kv" style="margin-top:14px">
                    <span>Service</span>
                    <b>${escapeHTML(service.serviceName || "")}</b>
                </div>

                <div class="kv">
                    <span>Booking date</span>
                    <b>${escapeHTML(date)}</b>
                </div>

                <div class="kv">
                    <span>Booking time</span>
                    <b>${escapeHTML(booking.bookingTime || "")}</b>
                </div>

                <div class="kv">
                    <span>Estimated pay</span>
                    <b>₹${Number(service.price || 0)}</b>
                </div>

                <div class="kv">
                    <span>Customer mobile</span>
                    <b>${escapeHTML(customer.mobile || "Not available")}</b>
                </div>

                <div class="kv">
                    <span>Address</span>
                    <b>${escapeHTML(booking.address || "")}</b>
                </div>

                <p class="muted small" style="margin:12px 0">
                    ${escapeHTML(booking.message || "No additional message.")}
                </p>

                ${actions}
            </article>
        `;
    }).join("");
}

// Filter Buttons
function setupBookingFilters() {
    const filterButtons = document.querySelectorAll("[data-status]");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            currentFilter = button.dataset.status;

            filterButtons.forEach(item => {
                item.classList.remove("on");
            });

            button.classList.add("on");

            renderProviderRequests();
        });
    });
}

// Escape HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Update Booking Status
async function updateBookingStatus(bookingId, status) {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(`${BOOKINGS_API}/${bookingId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to update booking.");
            return;
        }

        alert(data.message);
        await loadProviderRequests();

    } catch (error) {
        console.error("Booking Status Error:", error);
        alert("Unable to update booking status.");
    }
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    setupBookingFilters();
    loadProviderRequests();
});
