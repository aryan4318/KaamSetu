
const SERVICES_API = "http://localhost:5000/api/services";
const BOOKINGS_API = "http://localhost:5000/api/bookings";

let currentService = null;

async function loadServiceDetails() {
    const container = document.getElementById("serviceDetailsContainer");
    const token = localStorage.getItem("kaamsetuToken");

    const params = new URLSearchParams(window.location.search);
    const serviceId = params.get("id");

    if (!serviceId) {
        container.innerHTML = `
            <div class="card">
                <p>Service ID not found.</p>
            </div>
        `;
        return;
    }

    try {
        const response = await fetch(
            `${SERVICES_API}/${encodeURIComponent(serviceId)}`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            container.innerHTML = `
                <div class="card">
                    <p>${escapeHTML(data.message || "Unable to load service details.")}</p>
                </div>
            `;
            return;
        }

        const service = data.service;
        currentService = service;

        const provider = service.provider || {};

        const providerName = [
            provider.firstName,
            provider.lastName
        ].filter(Boolean).join(" ");

        container.innerHTML = `
            <div class="card">

                <h2>${escapeHTML(service.serviceName)}</h2>

                <p class="muted" style="margin-top:10px">
                    ${escapeHTML(service.description || "No description available.")}
                </p>

                <div style="margin-top:20px">
                    <h3>Service Information</h3>

                    <p><b>Price:</b> ₹${Number(service.price).toLocaleString("en-IN")}</p>
                    <p><b>Status:</b> Available</p>
                </div>

                <div style="margin-top:25px">
                    <h3>Provider Information</h3>

                    <p><b>Name:</b> ${escapeHTML(providerName || "Not provided")}</p>
                    <p><b>Mobile:</b> ${escapeHTML(provider.mobile || "Not provided")}</p>
                    <p><b>Email:</b> ${escapeHTML(provider.email || "Not provided")}</p>
                    <p><b>City:</b> ${escapeHTML(provider.city || "Not provided")}</p>
                    <p><b>Area:</b> ${escapeHTML(provider.area || "Not provided")}</p>
                    <p><b>Address:</b> ${escapeHTML(provider.address || "Not provided")}</p>
                    <p><b>Experience:</b> ${escapeHTML(provider.experience ?? "Not provided")} years</p>
                    <p><b>About Provider:</b> ${escapeHTML(provider.about || "Not provided")}</p>
                </div>

                <hr style="margin:25px 0">

                <div>
                    <h3>Book This Service</h3>
                    <p class="muted">Fill in your details to send a booking request.</p>

                    <form id="bookingForm">

                        <div class="form-group">
                            <label for="bookingDate">Booking Date</label>
                            <input type="date" id="bookingDate" required>
                        </div>

                        <div class="form-group">
                            <label for="bookingTime">Booking Time</label>
                            <input type="time" id="bookingTime" required>
                        </div>

                        <div class="form-group">
                            <label for="bookingAddress">Your Address</label>
                            <textarea id="bookingAddress" rows="3" required placeholder="Enter your complete address"></textarea>
                        </div>

                        <div class="form-group">
                            <label for="bookingMessage">Additional Message (Optional)</label>
                            <textarea id="bookingMessage" rows="3" placeholder="Any additional information"></textarea>
                        </div>

                        <button type="submit" class="btn" id="bookingSubmitBtn">
                            Send Booking Request
                        </button>

                        <p id="bookingMessageBox" style="margin-top:15px"></p>

                    </form>
                </div>

            </div>
        `;

        const dateInput = document.getElementById("bookingDate");
        const today = new Date();
        const localToday = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        dateInput.min = localToday;

        document.getElementById("bookingForm")
            .addEventListener("submit", submitBooking);

    } catch (error) {
        console.error("Service Details Error:", error);

        container.innerHTML = `
            <div class="card">
                <p>Unable to connect to server.</p>
            </div>
        `;
    }
}

async function submitBooking(event) {
    event.preventDefault();

    if (!currentService) return;

    const token = localStorage.getItem("kaamsetuToken");
    const messageBox = document.getElementById("bookingMessageBox");
    const submitBtn = document.getElementById("bookingSubmitBtn");

    const bookingData = {
        serviceId: currentService._id,
        bookingDate: document.getElementById("bookingDate").value,
        bookingTime: document.getElementById("bookingTime").value,
        address: document.getElementById("bookingAddress").value.trim(),
        message: document.getElementById("bookingMessage").value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";
    messageBox.textContent = "";

    try {
        const response = await fetch(BOOKINGS_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(bookingData)
        });

        const data = await response.json();

        if (!response.ok) {
            messageBox.style.color = "red";
            messageBox.textContent = data.message || "Booking failed.";
            return;
        }

        messageBox.style.color = "green";
        messageBox.textContent = "Booking request sent successfully!";

        document.getElementById("bookingForm").reset();

    } catch (error) {
        console.error("Booking Error:", error);
        messageBox.style.color = "red";
        messageBox.textContent = "Unable to connect to server.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Booking Request";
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

document.addEventListener("DOMContentLoaded", loadServiceDetails);
