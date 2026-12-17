
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const {
    getMyProfile,
    updateMyProfile,
    updateAvailability,
    uploadProfilePhoto,
    uploadWorkPhotos
} = require("../controllers/profileController");

const { protect } = require("../middleware/authMiddleware");

// Multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../uploads"));
    },

    filename: function (req, file, cb) {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1E9);

        cb(null, uniqueName + path.extname(file.originalname).toLowerCase());
    }
});

// Image validation
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG and WEBP images are allowed."));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Profile routes
router.get("/me", protect, getMyProfile);
router.put("/update", protect, updateMyProfile);
router.put("/availability", protect, updateAvailability);

// Profile photo upload
router.post(
    "/upload-photo",
    protect,
    upload.single("profilePhoto"),
    uploadProfilePhoto
);

// Multiple work photos upload (maximum 10)
router.post(
    "/upload-work-photos",
    protect,
    upload.array("workPhotos", 10),
    uploadWorkPhotos
);

module.exports = router;
