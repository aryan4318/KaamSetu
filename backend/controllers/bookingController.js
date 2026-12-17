
const Booking = require("../models/Booking");
const Service = require("../models/Service");

// Create Booking
const createBooking = async (req, res) => {
    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Only customers can create bookings."
            });
        }

        const {
            serviceId,
            bookingDate,
            bookingTime,
            address,
            message
        } = req.body;

        if (!serviceId || !bookingDate || !bookingTime || !address) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required booking details."
            });
        }

        const service = await Service.findOne({
            _id: serviceId,
            isActive: true
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found."
            });
        }

        const booking = await Booking.create({
            customer: req.user.userId,
            provider: service.provider,
            service: service._id,
            bookingDate,
            bookingTime,
            address,
            message: message || ""
        });

        return res.status(201).json({
            success: true,
            message: "Booking request sent successfully.",
            booking
        });

    } catch (error) {
        console.error("Create Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create booking."
        });
    }
};


// Get Customer Bookings
const getMyBookings = async (req, res) => {
    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Only customers can view their bookings."
            });
        }

        const bookings = await Booking.find({
            customer: req.user.userId
        })
            .populate("service", "serviceName description price")
            .populate("provider", "firstName lastName mobile city area")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get My Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch bookings."
        });
    }
};


// Get Provider Booking Requests
const getProviderBookings = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can view booking requests."
            });
        }

        const bookings = await Booking.find({
            provider: req.user.userId
        })
            .populate("service", "serviceName description price")
            .populate("customer", "firstName lastName mobile city area")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get Provider Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch booking requests."
        });
    }
};


// Get Provider Dashboard Stats
const getProviderDashboardStats = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can view dashboard statistics."
            });
        }

        const providerId = req.user.userId;

        // Total completed jobs
        const completedJobs = await Booking.countDocuments({
            provider: providerId,
            status: "completed"
        });

        // Total pending requests
        const pendingRequests = await Booking.countDocuments({
            provider: providerId,
            status: "pending"
        });

        // Start of current week (Monday)
        const now = new Date();
        const startOfWeek = new Date(now);
        const day = (now.getDay() + 6) % 7;

        startOfWeek.setDate(now.getDate() - day);
        startOfWeek.setHours(0, 0, 0, 0);

        // Completed bookings this week
        const weeklyBookings = await Booking.find({
            provider: providerId,
            status: "completed",
            completedAt: { $gte: startOfWeek }
        }).populate("service", "price");

        const weeklyEarnings = weeklyBookings.reduce(
            (total, booking) => total + Number(booking.service?.price || 0),
            0
        );

        return res.status(200).json({
            success: true,
            completedJobs,
            pendingRequests,
            weeklyEarnings
        });

    } catch (error) {
        console.error("Provider Dashboard Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard statistics."
        });
    }
};


// Get Provider Earnings
const getProviderEarnings = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can view earnings."
            });
        }

        const providerId = req.user.userId;

        const bookings = await Booking.find({
            provider: providerId,
            status: "completed",
            completedAt: { $ne: null }
        })
            .populate("service", "serviceName price")
            .populate("customer", "firstName lastName")
            .sort({ completedAt: -1 });

        const now = new Date();

        const monthStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

        const currentMonthBookings = bookings.filter(
            booking => new Date(booking.completedAt) >= monthStart
        );

        const monthlyEarnings = currentMonthBookings.reduce(
            (total, booking) => total + Number(booking.service?.price || 0),
            0
        );

        const platformFee = Math.round(monthlyEarnings * 0.10);

        const last7Days = [];

        for (let i = 6; i >= 0; i--) {
            const day = new Date(now);
            day.setHours(0, 0, 0, 0);
            day.setDate(day.getDate() - i);

            const nextDay = new Date(day);
            nextDay.setDate(nextDay.getDate() + 1);

            const dayEarnings = bookings
                .filter(booking => {
                    const completedDate = new Date(booking.completedAt);
                    return completedDate >= day && completedDate < nextDay;
                })
                .reduce(
                    (total, booking) => total + Number(booking.service?.price || 0),
                    0
                );

            last7Days.push({
                date: day,
                earnings: dayEarnings
            });
        }

        const recentBookings = bookings.slice(0, 10).map(booking => ({
            customerName: booking.customer
                ? `${booking.customer.firstName} ${booking.customer.lastName}`
                : "Customer",
            serviceName: booking.service?.serviceName || "Service",
            amount: Number(booking.service?.price || 0),
            completedAt: booking.completedAt
        }));

        return res.status(200).json({
            success: true,
            monthlyEarnings,
            platformFee,
            last7Days,
            recentBookings
        });

    } catch (error) {
        console.error("Provider Earnings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch provider earnings."
        });
    }
};



// Accept, Reject or Complete Booking
const updateBookingStatus = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can update booking status."
            });
        }

        const { status } = req.body;

        const allowedStatuses = [
            "accepted",
            "rejected",
            "completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking status."
            });
        }

        const booking = await Booking.findOne({
            _id: req.params.id,
            provider: req.user.userId
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        // Pending booking can only be accepted or rejected
        if (booking.status === "pending") {
            if (!["accepted", "rejected"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Accept the booking before completing it."
                });
            }
        }

        // Only accepted booking can be completed
        else if (booking.status === "accepted") {
            if (status !== "completed") {
                return res.status(400).json({
                    success: false,
                    message: "Only accepted bookings can be completed."
                });
            }
        }

        // No changes allowed after rejected or completed
        else {
            return res.status(400).json({
                success: false,
                message: "This booking has already been processed."
            });
        }

        booking.status = status;

        // Save exact completion date and time
        if (status === "completed") {
            booking.completedAt = new Date();
        }

        await booking.save();

        return res.status(200).json({
            success: true,
            message: `Booking ${status} successfully.`,
            booking
        });

    } catch (error) {
        console.error("Update Booking Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update booking status."
        });
    }
};


module.exports = {
    createBooking,
    getMyBookings,
    getProviderBookings,
    getProviderDashboardStats,
    updateBookingStatus,
    getProviderEarnings,
};