
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    adminLogin
} = require("../controllers/authController");

const {
    protect,
    authorizeRole
} = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin Login
router.post("/admin-login", adminLogin);

// Customer Dashboard
router.get(
    "/customer-dashboard",
    protect,
    authorizeRole("customer"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Customer Dashboard!",
            user: req.user
        });
    }
);

// Provider Dashboard
router.get(
    "/provider-dashboard",
    protect,
    authorizeRole("provider"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Provider Dashboard!",
            user: req.user
        });
    }
);

// Admin Dashboard Test Route
router.get(
    "/admin-dashboard",
    protect,
    authorizeRole("admin"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to KaamSetu Admin Dashboard!",
            user: req.user
        });
    }
);

module.exports = router;
