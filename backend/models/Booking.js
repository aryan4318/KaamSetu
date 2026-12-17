
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        service: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },

        bookingDate: {
            type: Date,
            required: true
        },

        bookingTime: {
            type: String,
            required: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        message: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
            default: "pending"
        },
        
        completedAt: {
    type: Date,
    default: null
}

    },
    { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
