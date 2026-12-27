import { useState } from "react";

import { motion } from "framer-motion";

import {
  Mail,
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CodeXml,
  BrainCircuit,
  MessageSquareText,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

import PasswordStrength from "../components/PasswordStrength";

import "../styles/AuthPage.css";

function AuthPage() {
  const { login, register } = useAuth();

  const [isLogin, setIsLogin] = useState(true);

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirm, setShowConfirm] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [remember, setRemember] = useState(
    Boolean(localStorage.getItem("rishi-email"))
  );

  const [form, setForm] = useState({
    name: "",
    email: localStorage.getItem("rishi-email") || "",
    password: "",
    confirmPassword: "",
  });

  const features = [
    {
      icon: BrainCircuit,
      title: "Intelligent assistance",
      description:
        "Explore ideas and understand complex topics.",
    },
    {
      icon: CodeXml,
      title: "Your coding companion",
      description:
        "Write, understand and improve your code.",
    },
    {
      icon: MessageSquareText,
      title: "Personal workspace",
      description:
        "Keep your ideas and prompts organized.",
    },
  ];

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function switchMode(loginMode) {
    if (loading) return;

    setIsLogin(loginMode);

    setShowPassword(false);

    setShowConfirm(false);

    setForm({
      name: "",
      email: form.email,
      password: "",
      confirmPassword: "",
    });
  }

  function validateForm() {
    if (
      !isLogin &&
      (
        form.name.trim().length < 3 ||
        form.name.trim().length > 50
      )
    ) {
      toast.error(
        "Name must contain 3 to 50 characters"
      );

      return false;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(form.email.trim())) {
      toast.error("Enter a valid email address");

      return false;
    }

    if (!form.password) {
      toast.error("Password is required");

      return false;
    }

    if (!isLogin) {
      if (form.password.length < 8) {
        toast.error(
          "Password must contain at least 8 characters"
        );

        return false;
      }

      if (
        new TextEncoder().encode(form.password)
          .length > 72
      ) {
        toast.error("Password is too long");

        return false;
      }

      if (!/[A-Z]/.test(form.password)) {
        toast.error("Add an uppercase letter");

        return false;
      }

      if (!/[0-9]/.test(form.password)) {
        toast.error("Add a number");

        return false;
      }

      if (!/[^A-Za-z0-9\s]/.test(form.password)) {
        toast.error("Add a special character");

        return false;
      }

      if (form.password !== form.confirmPassword) {
        toast.error("Passwords do not match");

        return false;
      }
    }

    return true;
  }

  // REAL BACKEND AUTHENTICATION

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading || !validateForm()) return;

    setLoading(true);

    try {
      const email = form.email.trim().toLowerCase();

      let result;

      if (isLogin) {
        result = await login({
          email,
          password: form.password,
        });

      } else {
        result = await register({
          name: form.name.trim(),
          email,
          password: form.password,
          confirmPassword: form.confirmPassword,
        });
      }

      if (remember) {
        localStorage.setItem(
          "rishi-email",
          email
        );

      } else {
        localStorage.removeItem("rishi-email");
      }

      toast.success(result.message);

    } catch (error) {
      toast.error(
        error.displayMessage ||
        "Authentication failed"
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">

      {/* LEFT SIDE */}

      <section className="auth-left">

        <div className="auth-glow auth-glow-one"></div>

        <div className="auth-glow auth-glow-two"></div>

        <div className="auth-grid"></div>

        <div className="auth-brand">

          <div className="auth-logo">
            <Sparkles size={25} />
          </div>

          <h2>Rishi AI</h2>

          <span>PRO</span>

        </div>

        <div className="auth-intro">

          <motion.div
            className="auth-robot-container"
            initial={{
              opacity: 0,
              scale: 0.85,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: 0.7,
            }}
          >

            <div className="auth-robot-glow"></div>

            <img
              src="/chatbot.png"
              alt="Rishi AI Assistant"
              className="auth-robot"
              draggable={false}
            />

          </motion.div>

          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.2,
            }}
          >

            <h1>
              One assistant.
              <br />
              <span>Endless ideas.</span>
            </h1>

            <p className="auth-description">
              A smarter way to write, learn,
              code and bring your ideas to life.
            </p>

          </motion.div>

          <div className="auth-features">

            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  className="auth-feature"
                  key={feature.title}
                  initial={{
                    opacity: 0,
                    x: -20,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    delay: 0.3 + index * 0.12,
                  }}
                >

                  <div className="auth-feature-icon">
                    <Icon size={22} />
                  </div>

                  <div>

                    <h4>{feature.title}</h4>

                    <p>{feature.description}</p>

                  </div>

                </motion.div>
              );
            })}

          </div>

        </div>

        <div className="auth-left-footer">
          © 2026 Rishi AI Pro
        </div>

      </section>

      {/* RIGHT SIDE */}

      <section className="auth-right">

        <div className="auth-mobile-brand">

          <img
            src="/chatbot.png"
            alt="Rishi AI"
          />

          <h2>Rishi AI Pro</h2>

        </div>

        <motion.div
          className="auth-card"
          initial={{
            opacity: 0,
            y: 25,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.5,
          }}
        >

          <div className="auth-top-label">

            <Sparkles size={16} />

            PERSONAL WORKSPACE

          </div>

          <div className="auth-heading">

            <h1>
              {isLogin
                ? "Welcome back"
                : "Create your account"}
            </h1>

            <p>
              {isLogin
                ? "Sign in to continue your AI journey."
                : "Start exploring Rishi AI today."}
            </p>

          </div>

          <div className="auth-tabs">

            <button
              type="button"
              className={
                isLogin
                  ? "auth-tab active"
                  : "auth-tab"
              }
              onClick={() => switchMode(true)}
              disabled={loading}
            >
              Sign in
            </button>

            <button
              type="button"
              className={
                !isLogin
                  ? "auth-tab active"
                  : "auth-tab"
              }
              onClick={() => switchMode(false)}
              disabled={loading}
            >
              Register
            </button>

          </div>

          <form
            className="auth-form"
            onSubmit={handleSubmit}
            noValidate
          >

            {!isLogin && (
              <div className="auth-field">

                <label htmlFor="auth-name">
                  Full name
                </label>

                <div className="auth-input">

                  <UserRound size={20} />

                  <input
                    id="auth-name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    maxLength={50}
                    disabled={loading}
                  />

                </div>

              </div>
            )}

            <div className="auth-field">

              <label htmlFor="auth-email">
                Email address
              </label>

              <div className="auth-input">

                <Mail size={20} />

                <input
                  id="auth-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  disabled={loading}
                />

              </div>

            </div>

            <div className="auth-field">

              <label htmlFor="auth-password">
                Password
              </label>

              <div className="auth-input">

                <LockKeyhole size={20} />

                <input
                  id="auth-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={
                    isLogin
                      ? "current-password"
                      : "new-password"
                  }
                  disabled={loading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label="Toggle password visibility"
                >

                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}

                </button>

              </div>

              {!isLogin && (
                <PasswordStrength
                  password={form.password}
                />
              )}

            </div>

            {!isLogin && (
              <div className="auth-field">

                <label htmlFor="auth-confirm">
                  Confirm password
                </label>

                <div className="auth-input">

                  <LockKeyhole size={20} />

                  <input
                    id="auth-confirm"
                    type={
                      showConfirm
                        ? "text"
                        : "password"
                    }
                    name="confirmPassword"
                    placeholder="Re-enter your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirm(!showConfirm)
                    }
                    aria-label="Toggle confirm password visibility"
                  >

                    {showConfirm ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}

                  </button>

                </div>

                {form.confirmPassword &&
                  form.password ===
                    form.confirmPassword && (
                    <div className="password-match">

                      <CheckCircle2 size={15} />

                      Passwords match

                    </div>
                  )}

              </div>
            )}

            <div className="auth-options">

              <label className="remember-option">

                <input
                  type="checkbox"
                  checked={remember}
                  disabled={loading}
                  onChange={(e) =>
                    setRemember(e.target.checked)
                  }
                />

                <span>Remember email</span>

              </label>

            </div>

            <motion.button
              type="submit"
              className="auth-submit"
              disabled={loading}
              whileHover={{
                y: -2,
              }}
              whileTap={{
                scale: 0.98,
              }}
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={21}
                    className="auth-loader"
                  />

                  {isLogin
                    ? "Signing in..."
                    : "Creating account..."}
                </>
              ) : (
                <>
                  {isLogin
                    ? "Sign in"
                    : "Create account"}

                  <ArrowRight size={21} />
                </>
              )}

            </motion.button>

          </form>

          <div className="auth-switch">

            <span>
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}
            </span>

            <button
              type="button"
              onClick={() => switchMode(!isLogin)}
              disabled={loading}
            >

              {isLogin ? "Register" : "Sign in"}

            </button>

          </div>

        </motion.div>

      </section>

    </div>
  );
}

export default AuthPage;