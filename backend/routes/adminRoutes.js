
const express = require("express");
const router = express.Router();

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const {
    getAdminStats,
    getAllUsers,
    updateUserStatus
} = require("../controllers/adminController");

// Admin Dashboard Statistics
router.get("/stats", protect, adminOnly, getAdminStats);

// Get All Customers and Providers
router.get("/users", protect, adminOnly, getAllUsers);

// Activate / Deactivate User
router.put("/users/:userId/status", protect, adminOnly, updateUserStatus);

module.exports = router;
