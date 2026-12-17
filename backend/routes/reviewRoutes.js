const express = require("express");
const router = express.Router();

const {
    createReview,
    getProviderReviews,
    getMyReviews,
    getProviderReviewStats
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");

// Customer submits review
router.post("/", protect, createReview);

router.get("/my-reviews", protect, getMyReviews);

// Provider gets latest reviews
router.get("/provider-reviews", protect, getProviderReviews);

router.get("/provider-stats", protect, getProviderReviewStats);



module.exports = router;