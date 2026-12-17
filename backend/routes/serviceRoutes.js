const express = require("express");
const router = express.Router();

const {
    addService,
    getMyServices,
    getAllServices,
    getSingleService,
    updateService,
    deleteService,
    getPublicCategoryCounts
} = require("../controllers/serviceController");

const { protect } = require("../middleware/authMiddleware");

// Public category counts for homepage
router.get("/public-category-counts", getPublicCategoryCounts);

// Add a new service
router.post("/", protect, addService);

// Get provider's services
router.get("/my-services", protect, getMyServices);

// Get all available services for customers
router.get("/all", protect, getAllServices);

// Get single service details
router.get("/:id", protect, getSingleService);

// Update a service
router.put("/:id", protect, updateService);

// Delete a service
router.delete("/:id", protect, deleteService);

module.exports = router;