
const User = require("../models/User");
const fs = require("fs");
const path = require("path");

// Get Logged-in User Profile
const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        console.error("Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching profile"
        });
    }
};


// Update User Profile
const updateMyProfile = async (req, res) => {
    try {
        const allowedFields = [
            "firstName",
            "lastName",
            "email",
            "city",
            "area",
            "address",
            "service",
            "experience",
            "about"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (
            req.user.role === "customer" &&
            (
                updates.service !== undefined ||
                updates.experience !== undefined ||
                updates.about !== undefined
            )
        ) {
            return res.status(403).json({
                success: false,
                message: "Customers cannot update provider details."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        console.error("Update Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Profile update failed"
        });
    }
};


// Update Provider Availability
const updateAvailability = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can update availability."
            });
        }

        const { isAvailable } = req.body;

        if (typeof isAvailable !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid availability status."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { isAvailable },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Availability updated successfully",
            isAvailable: user.isAvailable
        });

    } catch (error) {
        console.error("Availability Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update availability"
        });
    }
};


// Upload Provider Profile Photo
const uploadProfilePhoto = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can upload profile photos."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a photo."
            });
        }

        const user = await User.findById(req.user.userId);

        if (!user) {
            fs.unlinkSync(req.file.path);

            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Delete old profile photo
        if (user.profilePhoto) {
            const oldPhotoPath = path.join(
                __dirname,
                "..",
                user.profilePhoto.replace(/^\/+/, "")
            );

            if (fs.existsSync(oldPhotoPath)) {
                fs.unlinkSync(oldPhotoPath);
            }
        }

        user.profilePhoto = `/uploads/${req.file.filename}`;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile photo uploaded successfully.",
            profilePhoto: user.profilePhoto
        });

    } catch (error) {
        console.error("Profile Photo Upload Error:", error);

        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        return res.status(500).json({
            success: false,
            message: "Unable to upload profile photo."
        });
    }
};


// Upload Provider Work Photos
const uploadWorkPhotos = async (req, res) => {
    try {
        if (req.user.role !== "provider") {
            return res.status(403).json({
                success: false,
                message: "Only providers can upload work photos."
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select work photos."
            });
        }

        const user = await User.findById(req.user.userId);

        if (!user) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });

            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Maximum 10 work photos per provider
        if (user.workPhotos.length + req.files.length > 10) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });

            return res.status(400).json({
                success: false,
                message: "You can upload a maximum of 10 work photos."
            });
        }

        const newPhotos = req.files.map(
            file => `/uploads/${file.filename}`
        );

        user.workPhotos.push(...newPhotos);

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Work photos uploaded successfully.",
            workPhotos: user.workPhotos
        });

    } catch (error) {
        console.error("Work Photos Upload Error:", error);

        if (req.files) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to upload work photos."
        });
    }
};


module.exports = {
    getMyProfile,
    updateMyProfile,
    updateAvailability,
    uploadProfilePhoto,
    uploadWorkPhotos
};
