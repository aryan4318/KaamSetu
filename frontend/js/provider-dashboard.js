
const DASHBOARD_API = "http://localhost:5000/api/profile";
const BOOKINGS_API = "http://localhost:5000/api/bookings";
const REVIEWS_API = "http://localhost:5000/api/reviews";


// Load Provider Dashboard
async function loadProviderDashboard() {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(`${DASHBOARD_API}/me`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        const user = data.user;

        document.getElementById("providerDashboardName").textContent =
            user.firstName;

        document.getElementById("providerAvailability").checked =
            user.isAvailable !== false;

    } catch (error) {
        console.error("Dashboard Error:", error);
        alert("Unable to load provider dashboard.");
    }
}


// Load Dynamic Dashboard Statistics
async function loadProviderDashboardStats() {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const [bookingResponse, reviewResponse] = await Promise.all([
            fetch(`${BOOKINGS_API}/provider-stats`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }),

            fetch(`${REVIEWS_API}/provider-stats`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
        ]);

        const bookingData = await bookingResponse.json();
        const reviewData = await reviewResponse.json();

        if (!bookingResponse.ok) {
            throw new Error(
                bookingData.message || "Unable to load booking statistics."
            );
        }

        if (!reviewResponse.ok) {
            throw new Error(
                reviewData.message || "Unable to load review statistics."
            );
        }

        // Weekly Earnings
        document.getElementById("weeklyEarningsValue").textContent =
            `₹${Number(bookingData.weeklyEarnings || 0).toLocaleString("en-IN")}`;

        document.getElementById("weeklyEarningsInfo").textContent =
            "From completed jobs this week";

        // Completed Jobs
        document.getElementById("completedJobsValue").textContent =
            bookingData.completedJobs || 0;

        document.getElementById("completedJobsInfo").textContent =
            "Total completed jobs";

        // Average Rating
        document.getElementById("providerRatingValue").textContent =
            `${Number(reviewData.averageRating || 0).toFixed(1)} ★`;

        // Total Reviews
        document.getElementById("totalReviewsValue").textContent =
            `${reviewData.totalReviews || 0} total reviews`;

        // Pending Requests
        document.getElementById("pendingRequestsValue").textContent =
            bookingData.pendingRequests || 0;

        document.getElementById("pendingRequestsInfo").textContent =
            "Requests waiting for response";

    } catch (error) {
        console.error("Dashboard Stats Error:", error);

        document.getElementById("weeklyEarningsValue").textContent = "—";
        document.getElementById("completedJobsValue").textContent = "—";
        document.getElementById("providerRatingValue").textContent = "—";
        document.getElementById("totalReviewsValue").textContent =
            "Unable to load reviews";
        document.getElementById("pendingRequestsValue").textContent = "—";
    }
}


// Update Provider Availability
async function updateProviderAvailability() {
    const token = localStorage.getItem("kaamsetuToken");
    const checkbox = document.getElementById("providerAvailability");
    const newStatus = checkbox.checked;

    try {
        const response = await fetch(`${DASHBOARD_API}/availability`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                isAvailable: newStatus
            })
        });

        const data = await response.json();

        if (!response.ok) {
            checkbox.checked = !newStatus;
            alert(data.message);
            return;
        }

        alert(newStatus
            ? "You are now Available for jobs!"
            : "You are now Unavailable for jobs!");

    } catch (error) {
        checkbox.checked = !newStatus;
        console.error("Availability Error:", error);
        alert("Unable to update availability.");
    }
}


// Load Provider Booking Requests
async function loadProviderBookingRequests() {
    const token = localStorage.getItem("kaamsetuToken");
    const container = document.getElementById("providerBookingRequests");

    try {
        const response = await fetch(`${BOOKINGS_API}/provider-requests`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            container.innerHTML = `<p class="muted small">${escapeHTML(data.message || "Unable to load requests.")}</p>`;
            return;
        }

        const pendingBookings = (data.bookings || []).filter(
            booking => booking.status === "pending"
        );

        if (pendingBookings.length === 0) {
            container.innerHTML = `<p class="muted small">No new booking requests.</p>`;
            return;
        }

        container.innerHTML = pendingBookings.map(booking => {
            const customer = booking.customer || {};
            const service = booking.service || {};

            const customerName =
                `${customer.firstName || ""} ${customer.lastName || ""}`.trim();

            const date = new Date(booking.bookingDate).toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                }
            );

            return `
                <div class="row" style="margin-bottom:18px; flex-wrap:wrap;">
                    <div class="av alt">
                        ${escapeHTML((customer.firstName || "C").charAt(0).toUpperCase())}
                    </div>

                    <div class="grow">
                        <h4>${escapeHTML(customerName || "Customer")}</h4>
                        <div class="muted small">
                            ${escapeHTML(service.serviceName || "Service")}
                            · ${escapeHTML(customer.area || customer.city || "Location not available")}
                        </div>
                        <div class="muted small">
                            ${escapeHTML(date)} · ${escapeHTML(booking.bookingTime || "")}
                        </div>
                        <div class="muted small">Address: ${escapeHTML(booking.address || "")}</div>
                        <div class="muted small">Mobile: ${escapeHTML(customer.mobile || "Not available")}</div>
                        <div class="muted small">Price: ₹${Number(service.price || 0)}</div>

                        ${booking.message ? `
                            <div class="muted small">
                                Message: ${escapeHTML(booking.message)}
                            </div>
                        ` : ""}
                    </div>

                    <span class="badge b-wait">Pending</span>

                    <div class="acts">
                        <button class="btn btn-sm btn-ok"
                            onclick="updateProviderBookingStatus('${booking._id}', 'accepted')">
                            Accept
                        </button>

                        <button class="btn btn-sm btn-danger"
                            onclick="updateProviderBookingStatus('${booking._id}', 'rejected')">
                            Reject
                        </button>
                    </div>
                </div>
            `;
        }).join("");

    } catch (error) {
        console.error("Booking Requests Error:", error);
        container.innerHTML = `<p class="muted small">Unable to load booking requests.</p>`;
    }
}


// Load Latest Reviews
async function loadLatestReviews() {
    const token = localStorage.getItem("kaamsetuToken");
    const container = document.getElementById("latestReviewsList");

    try {
        const response = await fetch(
            `${REVIEWS_API}/provider-reviews`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            container.innerHTML = `
                <p class="muted small">
                    ${escapeHTML(data.message || "Unable to load reviews.")}
                </p>
            `;
            return;
        }

        const reviews = data.reviews || [];

        if (reviews.length === 0) {
            container.innerHTML = `
                <p class="muted small">No reviews yet.</p>
            `;
            return;
        }

        container.innerHTML = reviews.map(review => {
            const customer = review.customer || {};
            const customerName =
                `${customer.firstName || ""} ${customer.lastName || ""}`.trim();

            const rating = Math.max(
                0,
                Math.min(5, Number(review.rating) || 0)
            );

            return `
                <div class="review">
                    <div class="flex between">
                        <b>${escapeHTML(customerName || "Customer")}</b>
                        <span class="stars">${"★".repeat(rating)}${"☆".repeat(5 - rating)}</span>
                    </div>
                    <p class="muted small">
                        ${escapeHTML(review.comment || "")}
                    </p>
                </div>
            `;
        }).join("");

    } catch (error) {
        console.error("Latest Reviews Error:", error);
        container.innerHTML = `
            <p class="muted small">Unable to load reviews.</p>
        `;
    }
}


// Escape HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}


// Accept or Reject Booking
async function updateProviderBookingStatus(bookingId, status) {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(
            `${BOOKINGS_API}/${bookingId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to update booking.");
            return;
        }

        alert(data.message);

        loadProviderBookingRequests();
        loadProviderDashboardStats();

    } catch (error) {
        console.error("Update Booking Error:", error);
        alert("Unable to update booking status.");
    }
}


// Initialize Dashboard
document.addEventListener("DOMContentLoaded", function () {
    loadProviderDashboard();
    loadProviderDashboardStats();
    loadProviderBookingRequests();
    loadLatestReviews();

    document.getElementById("providerAvailability")
        .addEventListener("change", updateProviderAvailability);
});
