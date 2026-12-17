
const PROFILE_API = "http://localhost:5000/api/profile";
const SERVER_URL = "http://localhost:5000";

// Display profile photo
function showProfilePhoto(photoUrl) {
    const avatar = document.getElementById("providerAvatar");

    if (!avatar) return;

    avatar.style.overflow = "hidden";
    avatar.style.padding = "0";
    avatar.style.boxSizing = "border-box";

    const image = document.createElement("img");

    image.src = photoUrl;
    image.alt = "Provider Profile Photo";
    image.style.width = "100%";
    image.style.height = "100%";
    image.style.minWidth = "0";
    image.style.display = "block";
    image.style.objectFit = "cover";
    image.style.objectPosition = "center";
    image.style.borderRadius = "inherit";

    avatar.innerHTML = "";
    avatar.appendChild(image);
}


// Display Work Photos
function renderWorkPhotos(photos) {
    const container = document.getElementById("workPhotosPreview");

    if (!container) return;

    container.innerHTML = "";

    photos.forEach(photo => {
        const image = document.createElement("img");

        image.src = SERVER_URL + photo;
        image.alt = "Provider Work Photo";
        image.style.width = "100%";
        image.style.height = "110px";
        image.style.objectFit = "cover";
        image.style.borderRadius = "10px";

        container.appendChild(image);
    });
}


// Load Provider Profile
async function loadProviderProfile() {
    const token = localStorage.getItem("kaamsetuToken");

    try {
        const response = await fetch(`${PROFILE_API}/me`, {
            method: "GET",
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

        const fullName = `${user.firstName} ${user.lastName}`;

        document.getElementById("providerDisplayName").textContent = fullName;

        if (user.profilePhoto) {
            showProfilePhoto(SERVER_URL + user.profilePhoto);
        } else {
            document.getElementById("providerAvatar").textContent =
                `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
        }

        document.getElementById("providerName").value = fullName;
        document.getElementById("providerMobile").value = user.mobile;
        document.getElementById("providerService").value = user.service || "";
        document.getElementById("providerExperience").value = user.experience || "";
        document.getElementById("providerAbout").value = user.about || "";

        // Load saved work photos
        renderWorkPhotos(user.workPhotos || []);

    } catch (error) {
        console.error("Profile Error:", error);
        alert("Unable to load provider profile.");
    }
}


// Upload Profile Photo
function setupProfilePhotoUpload() {
    const photoInput = document.getElementById("providerPhotoInput");

    if (!photoInput) return;

    photoInput.addEventListener("change", async function () {
        const file = this.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select JPG, PNG or WEBP image.");
            this.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Photo size must be less than 5 MB.");
            this.value = "";
            return;
        }

        const token = localStorage.getItem("kaamsetuToken");

        const formData = new FormData();
        formData.append("profilePhoto", file);

        try {
            const response = await fetch(`${PROFILE_API}/upload-photo`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Photo upload failed.");
            }

            showProfilePhoto(
                SERVER_URL + data.profilePhoto + "?t=" + Date.now()
            );

            alert("Profile photo uploaded successfully!");

        } catch (error) {
            console.error("Photo Upload Error:", error);
            alert(error.message || "Unable to upload photo.");
        }

        this.value = "";
    });
}


// Upload Multiple Work Photos
function setupWorkPhotosUpload() {
    const workPhotosInput = document.getElementById("workPhotosInput");

    if (!workPhotosInput) return;

    workPhotosInput.addEventListener("change", async function () {
        const files = Array.from(this.files);

        if (files.length === 0) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (files.length > 10) {
            alert("You can select a maximum of 10 photos.");
            this.value = "";
            return;
        }

        for (const file of files) {
            if (!allowedTypes.includes(file.type)) {
                alert("Only JPG, PNG and WEBP images are allowed.");
                this.value = "";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                alert("Each photo must be less than 5 MB.");
                this.value = "";
                return;
            }
        }

        const token = localStorage.getItem("kaamsetuToken");

        const formData = new FormData();

        files.forEach(file => {
            formData.append("workPhotos", file);
        });

        try {
            const response = await fetch(
                `${PROFILE_API}/upload-work-photos`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Work photos upload failed.");
            }

            renderWorkPhotos(data.workPhotos);

            alert("Work photos uploaded successfully!");

        } catch (error) {
            console.error("Work Photos Upload Error:", error);
            alert(error.message || "Unable to upload work photos.");
        }

        this.value = "";
    });
}


// Update Provider Profile
document.getElementById("providerProfileForm")
    .addEventListener("submit", async function (e) {

        e.preventDefault();

        const token = localStorage.getItem("kaamsetuToken");

        const name = document.getElementById("providerName").value.trim();
        const nameParts = name.split(" ");

        const profileData = {
            firstName: nameParts[0],
            lastName: nameParts.slice(1).join(" "),
            service: document.getElementById("providerService").value.trim(),
            experience: Number(
                document.getElementById("providerExperience").value
            ),
            about: document.getElementById("providerAbout").value.trim()
        };

        try {
            const response = await fetch(`${PROFILE_API}/update`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(profileData)
            });

            const data = await response.json();

            if (response.ok) {
                alert("Provider profile updated successfully!");
                loadProviderProfile();
            } else {
                alert(data.message);
            }

        } catch (error) {
            console.error("Update Error:", error);
            alert("Unable to update provider profile.");
        }
    });


// Initialize
document.addEventListener("DOMContentLoaded", function () {
    loadProviderProfile();
    setupProfilePhotoUpload();
    setupWorkPhotosUpload();
});
