
const Review = require("../models/Review");
const Booking = require("../models/Booking");

// Create Customer Review
const createReview = async (req, res) => {
    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Only customers can submit reviews."
            });
        }

        const { bookingId, rating, comment } = req.body;

        if (!bookingId || !rating || !comment || !comment.trim()) {
            return res.status(400).json({
                success: false,
                message: "Booking, rating and comment are required."
            });
        }

        if (!Number.isInteger(Number(rating)) ||
            Number(rating) < 1 || Number(rating) > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5."
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            customer: req.user.userId
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        if (booking.status !== "completed") {
            return res.status(400).json({
                success: false,
                message: "You can review only completed bookings."
            });
        }

        const existingReview = await Review.findOne({
            booking: bookingId
        });

        if (existingReview) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this booking."
            });
        }

        const review = await Review.create({
            customer: req.user.userId,
            provider: booking.provider,
            booking: booking._id,
            rating: Number(rating),
            comment: comment.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully.",
            review
        });

    } catch (error) {
        console.error("Create Review Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit review."
        });
    }
};


const getMyReviews = async (req, res) => {
    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Only customers can view their reviews."
            });
        }

        const reviews = await Review.find({
            customer: req.user.userId
        }).select("booking rating comment");

        return res.status(200).json({
            success: true,
            reviews
        });

    } catch (error) {
        console.error("Get My Reviews Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your reviews."
        });
    }
};



const getProviderReviewStats = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can view review statistics."
            });
        }

        const stats = await Review.aggregate([
            {
                $match: {
                    provider: new (require("mongoose").Types.ObjectId)(req.user.userId)
                }
            },
            {
                $group: {
                    _id: null,
                    totalReviews: { $sum: 1 },
                    averageRating: { $avg: "$rating" }
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            totalReviews: stats[0]?.totalReviews || 0,
            averageRating: stats[0]?.averageRating
                ? Number(stats[0].averageRating.toFixed(1))
                : 0
        });

    } catch (error) {
        console.error("Provider Review Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch review statistics."
        });
    }
};



// Get latest reviews for logged-in provider
const getProviderReviews = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can view their reviews."
            });
        }

        const reviews = await Review.find({
            provider: req.user.userId
        })
            .populate("customer", "firstName lastName")
            .sort({ createdAt: -1 })
            .limit(5);

        return res.status(200).json({
            success: true,
            count: reviews.length,
            reviews
        });

    } catch (error) {
        console.error("Get Provider Reviews Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch reviews."
        });
    }
};

module.exports = {
    createReview,
    getProviderReviews,
    getMyReviews,
    getProviderReviewStats
};