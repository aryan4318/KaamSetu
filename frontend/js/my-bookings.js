
const BOOKINGS_API = "http://localhost:5000/api/bookings";
const REVIEWS_API = "http://localhost:5000/api/reviews";

async function loadMyBookings() {
    const container = document.getElementById("myBookingsContainer");
    const token = localStorage.getItem("kaamsetuToken");

    try {
        // Fetch bookings and customer's existing reviews
        const [bookingResponse, reviewResponse] = await Promise.all([
            fetch(`${BOOKINGS_API}/my-bookings`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }),

            fetch(`${REVIEWS_API}/my-reviews`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
        ]);

        const data = await bookingResponse.json();
        const reviewData = await reviewResponse.json();

        if (!bookingResponse.ok) {
            container.innerHTML = `
                <div class="card">
                    <p>${escapeHTML(data.message || "Unable to load bookings.")}</p>
                </div>
            `;
            return;
        }

        if (!reviewResponse.ok) {
            container.innerHTML = `
                <div class="card">
                    <p>${escapeHTML(reviewData.message || "Unable to load reviews.")}</p>
                </div>
            `;
            return;
        }

        const bookings = data.bookings || [];
        const reviews = reviewData.reviews || [];

        // Store already reviewed booking IDs
        const reviewedBookingIds = new Set(
            reviews.map(review => String(review.booking))
        );

        if (bookings.length === 0) {
            container.innerHTML = `
                <div class="card">
                    <h3>No bookings yet</h3>
                    <p class="muted">Explore services and book your first service.</p>
                    <a href="customer-dashboard.html" class="btn" style="margin-top:15px">
                        Find Services
                    </a>
                </div>
            `;
            return;
        }

        container.innerHTML = bookings.map(booking => {
            const provider = booking.provider || {};
            const service = booking.service || {};

            const providerName = [
                provider.firstName,
                provider.lastName
            ].filter(Boolean).join(" ");

            const status = booking.status || "pending";

            const statusClasses = {
                pending: "b-wait",
                accepted: "b-info",
                rejected: "b-off",
                completed: "b-ok",
                cancelled: "b-off"
            };

            const bookingDate = new Date(booking.bookingDate);

            const formattedDate = bookingDate.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });

            const alreadyReviewed = reviewedBookingIds.has(
                String(booking._id)
            );

            let reviewSection = "";

            if (status === "completed" && alreadyReviewed) {
                reviewSection = `
                    <div class="card" style="margin-top:15px">
                        <p class="muted">
                            ✓ You have already submitted your review.
                        </p>
                    </div>
                `;
            } else if (status === "completed") {
                reviewSection = `
                    <div class="card" style="margin-top:15px">
                        <h4>Rate this service</h4>

                        <label for="rating-${booking._id}">Your Rating</label>

                        <select id="rating-${booking._id}" class="input">
                            <option value="5">5 - Excellent</option>
                            <option value="4">4 - Very Good</option>
                            <option value="3">3 - Good</option>
                            <option value="2">2 - Fair</option>
                            <option value="1">1 - Poor</option>
                        </select>

                        <label for="comment-${booking._id}" style="display:block;margin-top:10px">
                            Your Review
                        </label>

                        <textarea
                            id="comment-${booking._id}"
                            class="input"
                            rows="3"
                            maxlength="500"
                            placeholder="Share your experience..."
                        ></textarea>

                        <button class="btn btn-sm"
                            style="margin-top:12px"
                            onclick="submitReview('${booking._id}')">
                            Submit Review
                        </button>
                    </div>
                `;
            }

            return `
                <div class="card" style="margin-bottom:20px">

                    <div class="row">
                        <div class="av alt">
                            ${escapeHTML((provider.firstName || "P").charAt(0).toUpperCase())}
                        </div>

                        <div class="grow">
                            <h4>${escapeHTML(service.serviceName || "Service")}</h4>

                            <div class="muted small">
                                Provider: ${escapeHTML(providerName || "Not available")}
                            </div>

                            <div class="muted small">
                                Price: ₹${Number(service.price || 0).toLocaleString("en-IN")}
                            </div>
                        </div>

                        <span class="badge ${statusClasses[status] || "b-wait"}">
                            ${escapeHTML(status.charAt(0).toUpperCase() + status.slice(1))}
                        </span>
                    </div>

                    <hr style="margin:15px 0">

                    <p><b>Booking Date:</b> ${escapeHTML(formattedDate)}</p>
                    <p><b>Booking Time:</b> ${escapeHTML(booking.bookingTime)}</p>
                    <p><b>Address:</b> ${escapeHTML(booking.address)}</p>
                    <p><b>Provider Mobile:</b> ${escapeHTML(provider.mobile || "Not available")}</p>
                    <p><b>Message:</b> ${escapeHTML(booking.message || "No additional message")}</p>

                    ${reviewSection}

                </div>
            `;
        }).join("");

    } catch (error) {
        console.error("My Bookings Error:", error);

        container.innerHTML = `
            <div class="card">
                <p>Unable to connect to server.</p>
            </div>
        `;
    }
}

async function submitReview(bookingId) {
    const token = localStorage.getItem("kaamsetuToken");

    const rating = document.getElementById(`rating-${bookingId}`).value;
    const comment = document.getElementById(`comment-${bookingId}`).value.trim();

    if (!comment) {
        alert("Please write your review.");
        return;
    }

    try {
        const response = await fetch(REVIEWS_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                bookingId,
                rating: Number(rating),
                comment
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to submit review.");
            return;
        }

        alert(data.message || "Review submitted successfully!");

        // Reload bookings and reviews
        loadMyBookings();

    } catch (error) {
        console.error("Submit Review Error:", error);
        alert("Unable to connect to server.");
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

document.addEventListener("DOMContentLoaded", loadMyBookings);
