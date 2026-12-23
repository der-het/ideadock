const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a name"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Please add a password"],
    },

    role: {
      type: String,
      enum: ["user", "company", "admin"],
      default: "user",
    },

    companyName: {
      type: String,
      trim: true,
      maxlength: 150,
      required: function () {
        return this.role === "company";
      },
    },

    companyWebsite: {
      type: String,
      trim: true,
      default: "",
    },

    companyDescription: {
      type: String,
      maxlength: 5000,
      default: "",
    },

    verificationStatus: {
      type: String,
      enum: ["not_required", "pending", "approved", "rejected", "suspended"],
      default: function () {
        return this.role === "company" ? "pending" : "not_required";
      },
    },

    verificationNote: {
      type: String,
      maxlength: 1000,
      default: "",
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    title: {
      type: String,
      trim: true,
    },

    location: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "",
    },

    skills: [
      {
        type: String,
      },
    ],

    avatar: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
