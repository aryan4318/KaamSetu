
const servicesList = document.getElementById("servicesList");
const servicesCount = document.getElementById("servicesCount");

const searchInput = document.getElementById("serviceSearchInput");
const areaFilter = document.getElementById("serviceAreaFilter");
const sortFilter = document.getElementById("serviceSortFilter");
const searchForm = document.getElementById("servicesSearchForm");

let allServices = [];
let selectedCategory = "all";

// HTML madhye text safe display karnyasathi
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

// Services API madhun data load kara
async function loadServices() {
    try {
        const token = localStorage.getItem("kaamsetuToken");

        if (!token) {
            window.location.href = "login.html";
            return;
        }

        const response = await fetch("http://localhost:5000/api/services/all", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Services load hot nahit.");
        }

        allServices = data.services || [];

        populateAreas();
        renderServices();

    } catch (error) {
        console.error("Services Error:", error);

        servicesCount.textContent = "Unable to load services.";

        servicesList.innerHTML = `
            <div class="card">
                <p class="muted">
                    ${escapeHTML(error.message)}
                </p>
                <p>Please check whether backend server is running.</p>
            </div>
        `;
    }
}

// Available areas dropdown madhye add kara
function populateAreas() {
    const areas = [
        ...new Set(
            allServices
                .map(item => item.provider?.area)
                .filter(area => area && area.trim() !== "")
        )
    ];

    areas.sort();

    areaFilter.innerHTML = `<option value="">All areas</option>`;

    areas.forEach(area => {
        const option = document.createElement("option");
        option.value = area;
        option.textContent = area;
        areaFilter.appendChild(option);
    });
}

// Category match kara
function matchesCategory(item) {
    if (selectedCategory === "all") {
        return true;
    }

    const serviceName = (
        item.serviceName || ""
    ).toLowerCase();

    const categoryKeywords = {
        electrician: ["electric", "electrical", "wiring"],
        plumber: ["plumb", "pipe", "tap"],
        cleaning: ["clean", "housekeeping"],
        ac: ["ac", "air condition", "air conditioner"],
        carpenter: ["carpent", "wood", "furniture"],
        salon: ["salon", "beauty", "hair", "makeup"]
    };

    const keywords = categoryKeywords[selectedCategory] || [];

    return keywords.some(keyword => serviceName.includes(keyword));
}

// Search, area ani price filter
function getFilteredServices() {
    let filtered = [...allServices];

    const searchText = searchInput.value.trim().toLowerCase();
    const selectedArea = areaFilter.value;

    if (searchText) {
        filtered = filtered.filter(item => {
            const serviceName = (
                item.serviceName || ""
            ).toLowerCase();

            const providerName = (
                `${item.provider?.firstName || ""} ${item.provider?.lastName || ""}`
            ).toLowerCase();

            const description = (
                item.description || ""
            ).toLowerCase();

            return (
                serviceName.includes(searchText) ||
                providerName.includes(searchText) ||
                description.includes(searchText)
            );
        });
    }

    if (selectedArea) {
        filtered = filtered.filter(item =>
            item.provider?.area === selectedArea
        );
    }

    filtered = filtered.filter(matchesCategory);

    const sortValue = sortFilter.value;

    if (sortValue === "low-high") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortValue === "high-low") {
        filtered.sort((a, b) => b.price - a.price);
    } else {
        filtered.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
    }

    return filtered;
}

// Service cards display kara
function renderServices() {
    const filteredServices = getFilteredServices();

    servicesCount.textContent =
        `${filteredServices.length} services available`;

    if (filteredServices.length === 0) {
        servicesList.innerHTML = `
            <div class="card">
                <h3>No services found</h3>
                <p class="muted">
                    Try changing your search or filters.
                </p>
            </div>
        `;

        return;
    }

    servicesList.innerHTML = filteredServices.map(item => {
        const provider = item.provider || {};

        const providerName = [
            provider.firstName,
            provider.lastName
        ].filter(Boolean).join(" ") || "Service Provider";

        const location = [
            provider.area,
            provider.city
        ].filter(Boolean).join(", ") || "Location not available";

        return `
            <article class="card pcard">

                <div class="pcard-body">
                    <h3>${escapeHTML(item.serviceName)}</h3>

                    <p class="muted">
                        Provider: ${escapeHTML(providerName)}
                    </p>

                    <p class="muted">
                        <span>📍</span>
                        ${escapeHTML(location)}
                    </p>

                    <p>
                        ${escapeHTML(item.description || "No description available.")}
                    </p>

                    <h3>
                        ₹${Number(item.price || 0).toLocaleString("en-IN")}
                    </h3>

                    <a
                        class="btn btn-primary btn-sm"
                        href="service-details.html?id=${encodeURIComponent(item._id)}"
                    >
                        View Details
                    </a>
                </div>

            </article>
        `;
    }).join("");
}

// Search button
searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    renderServices();

    servicesList.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

// Search typing
searchInput.addEventListener("input", renderServices);

// Area change
areaFilter.addEventListener("change", renderServices);

// Price sorting
sortFilter.addEventListener("change", renderServices);

// Category buttons
document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", function () {
        selectedCategory = this.dataset.category;

        document.querySelectorAll("[data-category]").forEach(btn => {
            btn.classList.remove("on");
        });

        this.classList.add("on");

        renderServices();
    });
});

// Page load hotach services load kara
loadServices();