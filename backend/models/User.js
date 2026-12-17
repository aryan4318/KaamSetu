
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true
    },

    lastName: {
      type: String,
      required: true,
      trim: true
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },

    role: {
      type: String,
      enum: ["customer", "provider", "admin"],
      required: true
    },

    city: {
      type: String,
      trim: true
    },

    area: {
      type: String,
      trim: true
    },

    address: {
  type: String,
  trim: true
    },

    service: {
      type: String,
      trim: true
    },

    experience: {
      type: Number,
      min: 0
    },

        about: {
      type: String,
      trim: true
    },

    // Provider Profile Photo
    profilePhoto: {
      type: String,
      default: ""
    },

    // Provider Work Photos
    workPhotos: {
    type: [String],
    default: []
    },

    isActive: {
      type: Boolean,
      default: true
    },

    isAvailable: {
    type: Boolean,
    default: true
},
  },
  {
    timestamps: true
  }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password during login
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

module.exports = User;
