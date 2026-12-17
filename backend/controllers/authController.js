const User = require("../models/User");
const jwt = require("jsonwebtoken");

const registerUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      mobile,
      email,
      password,
      role,
      city,
      area,
      service,
      experience
    } = req.body;

    // Check required fields
    if (!firstName || !lastName || !mobile || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields."
      });
    }

    // Validate role
    if (!["customer", "provider"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role."
      });
    }

    // Validate provider details
    if (
      role === "provider" &&
      (!service || experience === undefined ||
       experience === "" || !city)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provider service, experience and city are required."
      });
    }

    // Check password length
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters."
      });
    }

    // Check existing mobile
    const existingMobile = await User.findOne({ mobile });

    if (existingMobile) {
      return res.status(409).json({
        success: false,
        message: "Mobile number already registered."
      });
    }

    // Check existing email
    if (email) {
      const existingEmail = await User.findOne({
        email: email.toLowerCase()
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already registered."
        });
      }
    }

    // Create new user
    const user = await User.create({
      firstName,
      lastName,
      mobile,
      email: email || undefined,
      password,
      role,
      city,
      area,
      service: role === "provider" ? service : undefined,
      experience: role === "provider"
        ? Number(experience)
        : undefined
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful!",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        mobile: user.mobile,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Mobile number or email already exists."
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error during registration."
    });
  }
};

// LOGIN USER
const loginUser = async (req, res) => {
  try {
    const { loginValue, password } = req.body;

    // Check required fields
    if (!loginValue || !password) {
      return res.status(400).json({
        message: "Email/Mobile and password are required"
      });
    }

    // Find user by email or mobile
    const user = await User.findOne({
      $or: [
        { email: loginValue.trim().toLowerCase() },
        { mobile: loginValue.trim() }
      ]
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email/mobile or password"
      });
    }


    // Check if account is active
if (user.isActive === false) {
    return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact KaamSetu Admin."
    });
}

    // Verify password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email/mobile or password"
      });
    }

    // Generate JWT Token
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      message: "Server error during login"
    });
  }
};


// ADMIN LOGIN
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const adminEmail = email.trim().toLowerCase();

        if (!adminEmail.endsWith("@kaamsetu.com")) {
            return res.status(403).json({
                success: false,
                message: "Only official KaamSetu admin emails are allowed."
            });
        }

        const user = await User.findOne({
            email: adminEmail,
            role: "admin"
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Admin account not found."
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid password."
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful!",
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Admin Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during admin login."
        });
    }
};


module.exports = { registerUser, loginUser, adminLogin };
