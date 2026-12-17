
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

        if (!email || !email.endsWith("@kaamsetu.com")) {
            throw new Error("Admin email must end with @kaamsetu.com");
        }

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            throw new Error("This email is already registered.");
        }

        const admin = await User.create({
            firstName: process.env.ADMIN_FIRST_NAME,
            lastName: process.env.ADMIN_LAST_NAME,
            mobile: process.env.ADMIN_MOBILE,
            email,
            password: process.env.ADMIN_PASSWORD,
            role: "admin"
        });

        console.log("Admin account created successfully!");
        console.log("Admin Email:", admin.email);

    } catch (error) {
        console.error("Admin Creation Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
