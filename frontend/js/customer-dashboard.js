
const CUSTOMER_API = "http://localhost:5000/api/profile";
const SERVICES_API = "http://localhost:5000/api/services";

let allServices = [];

// Escape HTML for safety
function escapeCustomerHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Load Customer Name
async function loadCustomerName() {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(`${CUSTOMER_API}/me`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Customer Profile Error:", data.message);
            return;
        }

        document.getElementById("customerDashboardName").textContent =
            data.user.firstName;

    } catch (error) {
        console.error("Customer Profile Error:", error);
    }
}

// Load All Available Services
async function loadAvailableServices() {
    const container = document.getElementById("availableServicesList");
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(`${SERVICES_API}/all`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            container.innerHTML = `
                <div class="card">
                    <p>${escapeCustomerHTML(data.message)}</p>
                </div>
            `;
            console.error(data.message);
            return;
        }

        allServices = data.services || [];

        loadAreaOptions();
        applyServiceFilters();

    } catch (error) {
        console.error("Available Services Error:", error);

        container.innerHTML = `
            <div class="card">
                <p>Unable to connect to server.</p>
            </div>
        `;
    }
}

// Load Areas Dynamically
function loadAreaOptions() {
    const areaFilter = document.getElementById("serviceAreaFilter");

    const areas = [
        ...new Set(
            allServices
                .map(item => item.provider?.area)
                .filter(Boolean)
        )
    ].sort();

    areaFilter.innerHTML = `
        <option value="">All Areas</option>
        ${areas.map(area => `
            <option value="${escapeCustomerHTML(area)}">
                ${escapeCustomerHTML(area)}
            </option>
        `).join("")}
    `;
}

// Render Service Cards
function renderServices(services) {
    const container = document.getElementById("availableServicesList");

    if (services.length === 0) {
        container.innerHTML = `
            <div class="card">
                <p class="muted">No matching services found.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = services.map(item => {
        const provider = item.provider || {};

        const providerName = [
            provider.firstName,
            provider.lastName
        ].filter(Boolean).join(" ");

        const initials = providerName
            .split(" ")
            .filter(Boolean)
            .map(name => name.charAt(0))
            .join("")
            .substring(0, 2)
            .toUpperCase() || "KS";

        const location = [
            provider.area,
            provider.city
        ].filter(Boolean).join(", ");

        return `
            <article class="card pcard">

                <div class="flex">
                    <div class="av">
                        ${escapeCustomerHTML(initials)}
                    </div>

                    <div class="grow">
                        <h3 style="font-size:1.05rem">
                            ${escapeCustomerHTML(item.serviceName)}
                        </h3>

                        <div class="meta">
                            ${escapeCustomerHTML(providerName || "Provider")}
                        </div>
                    </div>
                </div>

                <p class="muted small" style="margin:12px 0">
                    ${escapeCustomerHTML(item.description || "No description available.")}
                </p>

                <div class="meta">
                    ${escapeCustomerHTML(location || "Location not provided")}
                </div>

                <div class="flex between" style="margin-top:15px">
                    <div class="price">
                        ₹${Number(item.price).toLocaleString("en-IN")}
                    </div>

                    <span class="badge b-ok">Available</span>
                </div>

                <div style="margin-top:15px">
                    <a class="btn btn-sm"
                       href="service-details.html?id=${encodeURIComponent(item._id)}">
                       View Details
                    </a>
                </div>

            </article>
        `;
    }).join("");
}

// Search, Category, Area and Price Filters
function applyServiceFilters(shouldScroll = false) {

    const searchValue = document
        .getElementById("serviceSearchInput")
        .value.trim().toLowerCase();

    const category = document
        .getElementById("serviceCategoryFilter")
        .value;

    const area = document
        .getElementById("serviceAreaFilter")
        .value.toLowerCase();

    const priceSort = document
        .getElementById("servicePriceFilter")
        .value;

    const categoryKeywords = {
        electrician: ["electrician", "electrical"],
        plumber: ["plumber", "plumbing"],
        cleaning: ["cleaning", "cleaner"],
        ac: ["ac", "air conditioner", "air conditioning"],
        carpenter: ["carpenter", "carpentry"],
        painter: ["painter", "painting"],
        salon: ["salon", "beauty", "haircut"],
        mover: ["mover", "moving", "packing", "packers"]
    };

    let filteredServices = allServices.filter(item => {

        const provider = item.provider || {};

        const providerName = [
            provider.firstName,
            provider.lastName
        ].join(" ");

        const location = [
            provider.area,
            provider.city
        ].join(" ");

        const searchableText = [
            item.serviceName,
            item.description,
            providerName,
            provider.service,
            location
        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableText.includes(searchValue);

        const matchesCategory = !category ||
            (categoryKeywords[category] || []).some(keyword =>
                searchableText.includes(keyword)
            );

        const matchesArea = !area ||
            String(provider.area || "").toLowerCase() === area;

        return matchesSearch && matchesCategory && matchesArea;
    });

    if (priceSort === "low") {
        filteredServices.sort((a, b) => a.price - b.price);
    }

    if (priceSort === "high") {
        filteredServices.sort((a, b) => b.price - a.price);
    }

    renderServices(filteredServices);

    if (shouldScroll) {
        document.getElementById("availableServicesList")
            .scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    }
}

// Initialize Customer Dashboard
document.addEventListener("DOMContentLoaded", function () {

    loadCustomerName();
    loadAvailableServices();

    document.getElementById("serviceSearchForm")
        .addEventListener("submit", function(event) {
            event.preventDefault();
            applyServiceFilters(true);
        });

});
