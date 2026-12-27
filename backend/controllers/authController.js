import User from "../models/User.js";

import asyncHandler from "../utils/asyncHandler.js";

import {
  generateToken,
  clearToken,
} from "../utils/generateToken.js";

// ====================================
// REGISTER USER
// ====================================

export const registerUser = asyncHandler(
  async (req, res) => {
    const {
      name,
      email,
      password,
    } = req.body;

    const existingUser = await User.findOne({
      email,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,

        message: "Email already registered",
      });
    }

    const user = await User.create({
      name,
      email,
      password,

      lastLogin: new Date(),
    });

    generateToken(res, user);

    res.status(201).json({
      success: true,

      message: "Account created successfully",

      user,
    });
  }
);

// ====================================
// LOGIN USER
// ====================================

export const loginUser = asyncHandler(
  async (req, res) => {
    const {
      email,
      password,
    } = req.body;

    const user = await User.findOne({
      email,
    }).select("+password +tokenVersion");

    if (!user) {
      return res.status(401).json({
        success: false,

        message: "Invalid email or password",
      });
    }

    const passwordMatched =
      await user.comparePassword(password);

    if (!passwordMatched) {
      return res.status(401).json({
        success: false,

        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,

        message: "Account is disabled",
      });
    }

    user.lastLogin = new Date();

    await user.save();

    generateToken(res, user);

    res.status(200).json({
      success: true,

      message: "Login successful",

      user,
    });
  }
);

// ====================================
// GET LOGGED-IN USER
// ====================================

export const getCurrentUser = asyncHandler(
  async (req, res) => {
    res.status(200).json({
      success: true,

      user: req.user,
    });
  }
);

// ====================================
// UPDATE PROFILE
// ====================================

export const updateProfile = asyncHandler(
  async (req, res) => {
    const { name } = req.body || {};

    if (
      typeof name !== "string" ||
      name.trim().length < 3 ||
      name.trim().length > 50
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Name must contain 3 to 50 characters",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,

      {
        $set: {
          name: name.trim(),
        },
      },

      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,

        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,

      message: "Profile updated successfully",

      user,
    });
  }
);

// ====================================
// LOGOUT USER
// ====================================

export const logoutUser = asyncHandler(
  async (req, res) => {
    await User.updateOne(
      {
        _id: req.user._id,
      },

      {
        $inc: {
          tokenVersion: 1,
        },
      }
    );

    clearToken(res);

    res.status(200).json({
      success: true,

      message: "Logged out successfully",
    });
  }
);