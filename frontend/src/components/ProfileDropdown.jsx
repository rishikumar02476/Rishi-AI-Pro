import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  UserRound,
  LogOut,
  Moon,
  Sun,
  ChevronDown,
  ChevronRight,
  Check,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import { useAuth } from "../context/AuthContext";

import ProfileModal from "./ProfileModal";

import LogoutModal from "./LogoutModal";

import "../styles/ProfileDropdown.css";

function ProfileDropdown({
  lightMode,
  setLightMode,
}) {
  const { user, initials } = useAuth();

  const [open, setOpen] = useState(false);

  const [showProfile, setShowProfile] =
    useState(false);

  const [showLogout, setShowLogout] =
    useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  return (
    <>
      <div
        className="profile-dropdown-container"
        ref={dropdownRef}
      >

        <button
          className="profile-trigger"
          onClick={() => setOpen(!open)}
          aria-label="Open profile menu"
          aria-expanded={open}
        >

          <div className="dropdown-avatar">
            {initials}
          </div>

          <ChevronDown
            size={16}
            className={
              open
                ? "dropdown-chevron open"
                : "dropdown-chevron"
            }
          />

        </button>

        <AnimatePresence>

          {open && (
            <motion.div
              className="profile-dropdown-menu"
              initial={{
                opacity: 0,
                y: -10,
                scale: 0.96,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: -8,
                scale: 0.96,
              }}
              transition={{
                duration: 0.2,
              }}
            >

              <div className="dropdown-user">

                <div className="dropdown-large-avatar">
                  {initials}
                </div>

                <div className="dropdown-user-info">

                  <h3>{user?.name}</h3>

                  <p title={user?.email}>
                    {user?.email}
                  </p>

                </div>

              </div>

              <div className="dropdown-separator"></div>

              <div className="dropdown-options">

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setOpen(false);
                    setShowProfile(true);
                  }}
                >

                  <UserRound size={19} />

                  <span>My Profile</span>

                  <ChevronRight size={16} />

                </button>

                <button
                  className="dropdown-item"
                  onClick={() =>
                    setLightMode(!lightMode)
                  }
                >

                  {lightMode ? (
                    <Moon size={19} />
                  ) : (
                    <Sun size={19} />
                  )}

                  <span>
                    {lightMode
                      ? "Dark mode"
                      : "Light mode"}
                  </span>

                  <div className="theme-switch">

                    <div
                      className={`theme-switch-dot ${
                        lightMode ? "enabled" : ""
                      }`}
                    />

                  </div>

                </button>

              </div>

              <div className="dropdown-separator"></div>

              <div className="dropdown-plan">

                <div className="plan-icon">
                  <Check size={15} />
                </div>

                <div>

                  <h4>Personal workspace</h4>

                  <p>
                    {user?.role === "admin"
                      ? "Administrator"
                      : "Free account"}
                  </p>

                </div>

              </div>

              <div className="dropdown-separator"></div>

              <button
                className="dropdown-item logout-option"
                onClick={() => {
                  setOpen(false);
                  setShowLogout(true);
                }}
              >

                <LogOut size={19} />

                <span>Log out</span>

              </button>

            </motion.div>
          )}

        </AnimatePresence>

      </div>

      {showProfile && (
        <ProfileModal
          onClose={() => setShowProfile(false)}
        />
      )}

      {showLogout && (
        <LogoutModal
          onClose={() => setShowLogout(false)}
        />
      )}

    </>
  );
}

export default ProfileDropdown;