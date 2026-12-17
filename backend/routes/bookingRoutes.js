
const express = require("express");
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getProviderBookings,
    getProviderDashboardStats,
    getProviderEarnings,
    updateBookingStatus
} = require("../controllers/bookingController");

const { protect } = require("../middleware/authMiddleware");

// Customer routes
router.post("/", protect, createBooking);
router.get("/my-bookings", protect, getMyBookings);
router.get("/provider-earnings", protect, getProviderEarnings);

// Provider routes
router.get("/provider-requests", protect, getProviderBookings);
router.get("/provider-stats", protect, getProviderDashboardStats);
router.put("/:id/status", protect, updateBookingStatus);

module.exports = router;
