
const SERVICES_API = "http://localhost:5000/api/services";

// Get login token
function getToken() {
    return localStorage.getItem("kaamsetuToken");
}

// Escape HTML to keep displayed content safe
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

// Load provider services
async function loadServices() {
    const servicesList = document.getElementById("servicesList");

    servicesList.innerHTML = "<p class='muted'>Loading your services...</p>";

    try {
        const response = await fetch(`${SERVICES_API}/my-services`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            servicesList.innerHTML = "<p>Unable to load services.</p>";
            alert(data.message || "Something went wrong.");
            return;
        }

        const services = data.services || [];

        if (services.length === 0) {
            servicesList.innerHTML =
                "<p class='muted'>No services added yet. Add your first service!</p>";
            return;
        }

        servicesList.innerHTML = services.map(service => `
            <div class="row">
                <div class="grow">
                    <strong>${escapeHTML(service.serviceName)}</strong>
                    <p class="muted">${escapeHTML(service.description || "")}</p>
                </div>

                <div class="price">₹${Number(service.price).toLocaleString("en-IN")}</div>

                <div class="acts">
                    <button class="btn btn-sm"
                        type="button"
                        onclick="editService('${service._id}')">
                        Edit
                    </button>

                    <button class="btn btn-sm btn-danger"
                        type="button"
                        onclick="deleteService('${service._id}')">
                        Delete
                    </button>
                </div>
            </div>
        `).join("");

    } catch (error) {
        console.error("Load Services Error:", error);
        servicesList.innerHTML = "<p>Unable to connect to server.</p>";
    }
}

// Add or update service
document.getElementById("serviceForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const serviceId = document.getElementById("serviceId").value;

    const serviceData = {
        serviceName: document.getElementById("serviceName").value.trim(),
        price: Number(document.getElementById("servicePrice").value),
        description: document.getElementById("serviceDescription").value.trim()
    };

    const saveButton = document.getElementById("saveServiceBtn");
    saveButton.disabled = true;

    try {
        const url = serviceId
            ? `${SERVICES_API}/${serviceId}`
            : SERVICES_API;

        const response = await fetch(url, {
            method: serviceId ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`
            },
            body: JSON.stringify(serviceData)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to save service.");
            return;
        }

        alert(serviceId ? "Service updated successfully!" : "Service added successfully!");

        resetServiceForm();
        await loadServices();

    } catch (error) {
        console.error("Save Service Error:", error);
        alert("Unable to connect to server.");
    } finally {
        saveButton.disabled = false;
    }
});

// Edit service
async function editService(serviceId) {
    try {
        const response = await fetch(`${SERVICES_API}/my-services`, {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to find service.");
            return;
        }

        const service = (data.services || []).find(item => item._id === serviceId);

        if (!service) {
            alert("Service not found.");
            return;
        }

        document.getElementById("serviceId").value = service._id;
        document.getElementById("serviceName").value = service.serviceName;
        document.getElementById("servicePrice").value = service.price;
        document.getElementById("serviceDescription").value = service.description || "";

        document.getElementById("formHeading").textContent = "Edit service";
        document.getElementById("saveServiceBtn").textContent = "Update service";
        document.getElementById("cancelEditBtn").style.display = "inline-block";

        document.getElementById("serviceForm").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error("Edit Service Error:", error);
        alert("Unable to connect to server.");
    }
}

// Delete service
async function deleteService(serviceId) {
    const confirmed = confirm("Are you sure you want to delete this service?");

    if (!confirmed) return;

    try {
        const response = await fetch(`${SERVICES_API}/${serviceId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to delete service.");
            return;
        }

        alert("Service deleted successfully!");
        await loadServices();

    } catch (error) {
        console.error("Delete Service Error:", error);
        alert("Unable to connect to server.");
    }
}

// Reset form
function resetServiceForm() {
    document.getElementById("serviceForm").reset();
    document.getElementById("serviceId").value = "";

    document.getElementById("formHeading").textContent = "Add a service";
    document.getElementById("saveServiceBtn").textContent = "Save service";
    document.getElementById("cancelEditBtn").style.display = "none";
}

// Cancel edit
document.getElementById("cancelEditBtn").addEventListener("click", resetServiceForm);

// Load services when page opens
document.addEventListener("DOMContentLoaded", loadServices);
