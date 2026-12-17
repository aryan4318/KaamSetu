
const EARNINGS_API = "http://localhost:5000/api/bookings/provider-earnings";

async function loadProviderEarnings() {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(EARNINGS_API, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load earnings.");
        }

        // Monthly Earnings
        document.getElementById("monthlyEarningsValue").textContent =
            formatCurrency(data.monthlyEarnings);

        // Platform Fee
        document.getElementById("platformFeeValue").textContent =
            formatCurrency(data.platformFee);

        // Withdrawal is not connected yet
        document.getElementById("withdrawableEarningsValue").textContent =
            "Not available";

        // Weekly Chart
        renderWeeklyChart(data.last7Days || []);

        // Recent Completed Jobs
        renderRecentBookings(data.recentBookings || []);

    } catch (error) {
        console.error("Provider Earnings Error:", error);

        document.getElementById("monthlyEarningsValue").textContent = "—";
        document.getElementById("platformFeeValue").textContent = "—";

        document.getElementById("earningsWeeklyChart").innerHTML =
            `<p class="muted">Unable to load earnings chart.</p>`;

        document.getElementById("recentEarningsList").innerHTML =
            `<p class="muted">Unable to load recent jobs.</p>`;
    }
}

// Currency Format
function formatCurrency(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

// Weekly Earnings Chart
function renderWeeklyChart(days) {
    const container = document.getElementById("earningsWeeklyChart");

    if (days.length === 0) {
        container.innerHTML = `<p class="muted">No earnings data available.</p>`;
        return;
    }

    const maxEarnings = Math.max(
        ...days.map(day => Number(day.earnings || 0)),
        1
    );

    container.innerHTML = days.map(day => {
        const earnings = Number(day.earnings || 0);
        const height = earnings > 0
            ? Math.max((earnings / maxEarnings) * 100, 5)
            : 0;

        return `
            <i
                title="${escapeHTML(new Date(day.date).toLocaleDateString("en-IN"))}: ${formatCurrency(earnings)}"
                style="height:${height}%">
            </i>
        `;
    }).join("");
}

// Recent Completed Bookings
function renderRecentBookings(bookings) {
    const container = document.getElementById("recentEarningsList");

    if (bookings.length === 0) {
        container.innerHTML = `
            <p class="muted">No completed jobs yet.</p>
        `;
        return;
    }

    container.innerHTML = bookings.map(booking => {
        const date = new Date(booking.completedAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        return `
            <div class="row">
                <div class="grow">
                    <h4>
                        ${escapeHTML(booking.customerName)}
                        · ${escapeHTML(booking.serviceName)}
                    </h4>
                    <div class="muted small">${escapeHTML(date)}</div>
                </div>

                <span class="badge b-ok">Completed</span>

                <div class="price">
                    ${formatCurrency(booking.amount)}
                </div>
            </div>
        `;
    }).join("");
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

// Initialize
document.addEventListener("DOMContentLoaded", loadProviderEarnings);
