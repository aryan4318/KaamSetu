
const User = require("../models/User");
const Service = require("../models/Service");
const Booking = require("../models/Booking");

// Admin Dashboard Statistics
const getAdminStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: "customer" });
        const totalProviders = await User.countDocuments({ role: "provider" });
        const totalServices = await Service.countDocuments();
        const totalBookings = await Booking.countDocuments();

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalProviders,
                totalServices,
                totalBookings
            }
        });

    } catch (error) {
        console.error("Admin Stats Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to load admin statistics."
        });
    }
};

// Get All Customers and Providers
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({
            role: { $in: ["customer", "provider"] }
        })
        .select("-password")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get Users Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch users."
        });
    }
};

// Update User Account Status
const updateUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false."
            });
        }

        const user = await User.findOneAndUpdate(
            {
                _id: userId,
                role: { $in: ["customer", "provider"] }
            },
            { isActive },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: `User account ${isActive ? "activated" : "deactivated"} successfully.`,
            user
        });

    } catch (error) {
        console.error("Update User Status Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update user status."
        });
    }
};

module.exports = {
    getAdminStats,
    getAllUsers,
    updateUserStatus
};
