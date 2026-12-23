const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign({ id: id.toString() }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  bio: user.bio || "",
  skills: user.skills || [],
  title: user.title || "",
  location: user.location || "",
  avatar: user.avatar || "",
  companyName: user.companyName || "",
  companyWebsite: user.companyWebsite || "",
  companyDescription: user.companyDescription || "",
  verificationStatus:
    user.verificationStatus ||
    (user.role === "company" ? "pending" : "not_required"),
  verificationNote: user.verificationNote || "",
});

const parseSkills = (skills) => {
  if (Array.isArray(skills)) {
    return skills
      .map(String)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  if (typeof skills === "string") {
    try {
      const parsed = JSON.parse(skills);
      if (Array.isArray(parsed)) return parseSkills(parsed);
    } catch {}

    return skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [];
};

const validWebsite = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

// Individual and company registration
const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      bio,
      skills,
      accountType = "user",
      companyName,
      companyWebsite,
      companyDescription,
    } = req.body;

    if (!["user", "company"].includes(accountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type",
      });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and at most 72 bytes",
      });
    }

    const isCompany = accountType === "company";

    if (isCompany) {
      if (
        typeof companyName !== "string" ||
        !companyName.trim() ||
        companyName.trim().length > 150
      ) {
        return res.status(400).json({
          success: false,
          message: "A valid company name is required",
        });
      }

      if (
        companyWebsite !== undefined &&
        (typeof companyWebsite !== "string" ||
          !validWebsite(companyWebsite.trim()))
      ) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid company website",
        });
      }

      if (
        companyDescription !== undefined &&
        (typeof companyDescription !== "string" ||
          companyDescription.length > 5000)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid company description",
        });
      }
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,

      // Never accept admin role from public registration.
      role: isCompany ? "company" : "user",

      bio: typeof bio === "string" ? bio : "",
      skills: parseSkills(skills),
      title: "",
      location: "",
      avatar: "",

      ...(isCompany
        ? {
            companyName: companyName.trim(),
            companyWebsite: companyWebsite?.trim() || "",
            companyDescription: companyDescription?.trim() || "",
            verificationStatus: "pending",
          }
        : {
            verificationStatus: "not_required",
          }),
    });

    return res.status(201).json({
      success: true,
      message: isCompany
        ? "Company registered. Admin verification is pending."
        : "Registration successful",
      token: generateToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

// Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token: generateToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// Current authenticated user
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
};

// Update profile
const updateProfile = async (req, res) => {
  try {
    const { name, title, location, bio, skills } = req.body;

    const updateFields = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      updateFields.name = name.trim();
    }

    if (typeof title === "string") updateFields.title = title;
    if (typeof location === "string") updateFields.location = location;
    if (typeof bio === "string") updateFields.bio = bio;

    if (skills !== undefined) {
      updateFields.skills = parseSkills(skills);
    }

    if (req.file) {
      updateFields.avatar = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateFields },
      { returnDocument: "after", runValidators: true },
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return res.status(500).json({
      success: false,
      message: "Profile update failed",
    });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required",
      });
    }

    if (newPassword.length < 8 || Buffer.byteLength(newPassword) > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters and at most 72 bytes",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    if (await bcrypt.compare(newPassword, user.password)) {
      return res.status(400).json({
        success: false,
        message: "New password must be different",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Password change error:", error);

    return res.status(500).json({
      success: false,
      message: "Password change failed",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  changePassword,
};
