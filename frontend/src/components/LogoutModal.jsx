import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  LogOut,
  X,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

import "../styles/LogoutModal.css";

function LogoutModal({ onClose }) {
  const { logout } = useAuth();

  const [loading, setLoading] =
    useState(false);

  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  async function handleLogout() {
    if (loading) return;

    setLoading(true);

    try {
      await logout();

      toast.success("Logged out successfully");

    } catch (error) {
      setLoading(false);

      toast.error(
        error.displayMessage ||
        "Unable to log out"
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="logout-modal"
      aria-labelledby="logout-title"
      onCancel={(e) => {
        if (loading) {
          e.preventDefault();
        } else {
          onClose();
        }
      }}
      onClick={(e) => {
        if (
          e.target === dialogRef.current &&
          !loading
        ) {
          onClose();
        }
      }}
    >

      <div className="logout-content">

        <button
          className="logout-close"
          onClick={onClose}
          disabled={loading}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="logout-icon">
          <LogOut size={35} />
        </div>

        <h2 id="logout-title">
          Log out of Rishi AI?
        </h2>

        <p>
          You will be signed out on all devices.
          Your saved conversations will be available
          when you sign in again.
        </p>

        <div className="logout-actions">

          <button
            className="logout-cancel"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            className="logout-confirm"
            onClick={handleLogout}
            disabled={loading}
          >

            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="auth-loader"
                />

                Logging out...
              </>
            ) : (
              <>
                <LogOut size={18} />

                Log out
              </>
            )}

          </button>

        </div>

      </div>

    </dialog>
  );
}

export default LogoutModal;