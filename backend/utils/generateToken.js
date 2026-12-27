import jwt from "jsonwebtoken";

import env from "../config/env.js";

export const COOKIE_NAME = "rishi_ai_token";

export const cookieOptions = {
  httpOnly: true,

  secure: env.NODE_ENV === "production",

  sameSite: "lax",

  path: "/",
};

export const generateToken = (res, user) => {
  if (!env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
  }

  const token = jwt.sign(
    {
      id: user._id.toString(),

      tokenVersion: user.tokenVersion ?? 0,
    },

    env.JWT_SECRET,

    {
      expiresIn: env.JWT_EXPIRES_IN,

      algorithm: "HS256",
    }
  );

  const decoded = jwt.decode(token);

  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,

    expires: new Date(decoded.exp * 1000),
  });
};

export const clearToken = (res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
};