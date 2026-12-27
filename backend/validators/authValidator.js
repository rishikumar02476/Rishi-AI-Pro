const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegister = (
  req,
  res,
  next
) => {
  const {
    name,
    email,
    password,
    confirmPassword,
  } = req.body || {};

  if (
    typeof name !== "string" ||
    name.trim().length < 3 ||
    name.trim().length > 50
  ) {
    return res.status(400).json({
      success: false,
      message: "Name must contain 3 to 50 characters",
    });
  }

  if (
    typeof email !== "string" ||
    email.trim().length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid email address",
    });
  }

  if (
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Password must contain at least 8 characters",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      success: false,
      message: "Password must not exceed 72 bytes",
    });
  }

  if (!/[A-Z]/.test(password)) {
    return res.status(400).json({
      success: false,
      message: "Add an uppercase letter",
    });
  }

  if (!/[0-9]/.test(password)) {
    return res.status(400).json({
      success: false,
      message: "Add a number",
    });
  }

  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return res.status(400).json({
      success: false,
      message: "Add a special character",
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match",
    });
  }

  req.body.name = name.trim();

  req.body.email = email.trim().toLowerCase();

  next();
};

export const validateLogin = (
  req,
  res,
  next
) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    !emailPattern.test(email.trim()) ||
    email.trim().length > 254 ||
    typeof password !== "string" ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter valid login details",
    });
  }

  req.body.email = email.trim().toLowerCase();

  next();
};