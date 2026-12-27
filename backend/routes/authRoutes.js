import express from "express";

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateProfile,
} from "../controllers/authController.js";

import {
  validateRegister,
  validateLogin,
} from "../validators/authValidator.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  authLimiter,
} from "../middleware/rateLimiter.js";

const router = express.Router();

// REGISTER

router.post(
  "/register",
  authLimiter,
  validateRegister,
  registerUser
);

// LOGIN

router.post(
  "/login",
  authLimiter,
  validateLogin,
  loginUser
);

// CURRENT USER

router.get(
  "/me",
  protect,
  getCurrentUser
);

// UPDATE PROFILE

router.patch(
  "/profile",
  protect,
  updateProfile
);

// LOGOUT

router.post(
  "/logout",
  protect,
  logoutUser
);

export default router;