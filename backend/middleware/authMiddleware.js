import jwt from "jsonwebtoken";

import User from "../models/User.js";

import env from "../config/env.js";

import {
  COOKIE_NAME,
} from "../utils/generateToken.js";

import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(
  async (req, res, next) => {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        success: false,

        message: "Please login to continue",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        env.JWT_SECRET,
        {
          algorithms: ["HS256"],
        }
      );

    } catch {
      return res.status(401).json({
        success: false,

        message:
          "Session expired or invalid. Please login again.",
      });
    }

    const user = await User.findById(
      decoded.id
    ).select("+tokenVersion");

    if (!user) {
      return res.status(401).json({
        success: false,

        message: "Account not found",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,

        message: "Account is disabled",
      });
    }

    if (user.tokenVersion !== decoded.tokenVersion) {
      return res.status(401).json({
        success: false,

        message: "Session is no longer valid",
      });
    }

    req.user = user;

    next();
  }
);

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,

      message: "Admin access required",
    });
  }

  next();
};