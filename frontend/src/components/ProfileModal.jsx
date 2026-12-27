import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  X,
  UserRound,
  Mail,
  Save,
  Pencil,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

import "../styles/ProfileModal.css";

function ProfileModal({ onClose }) {
  const {
    user,
    initials,
    updateProfile,
  } = useAuth();

  const [name, setName] = useState(
    user?.name || ""
  );

  const [loading, setLoading] = useState(false);

  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  async function handleSave(e) {
    e.preventDefault();

    if (loading) return;

    if (
      name.trim().length < 3 ||
      name.trim().length > 50
    ) {
      toast.error(
        "Name must contain 3 to 50 characters"
      );

      return;
    }

    if (name.trim() === user.name) {
      toast("No changes to save");

      return;
    }

    setLoading(true);

    try {
      const result = await updateProfile(
        name.trim()
      );

      onClose();

      toast.success(result.message);

    } catch (error) {
      setLoading(false);

      toast.error(
        error.displayMessage ||
        "Unable to update profile"
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="profile-modal"
      aria-labelledby="profile-title"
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

      <div className="profile-modal-inner">

        <div className="profile-modal-header">

          <div>

            <h2 id="profile-title">
              My Profile
            </h2>

            <p>
              Manage your personal information
            </p>

          </div>

          <button
            className="profile-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Close profile"
          >
            <X size={22} />
          </button>

        </div>

        <div className="profile-cover">

          <div className="profile-cover-avatar">
            {initials}
          </div>

          <h3>{user?.name}</h3>

          <p>{user?.email}</p>

        </div>

        <form
          className="profile-form"
          onSubmit={handleSave}
        >

          <div className="profile-field">

            <label htmlFor="profile-name">
              Display name
            </label>

            <div className="profile-input">

              <UserRound size={20} />

              <input
                id="profile-name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                placeholder="Enter your name"
                maxLength={50}
                disabled={loading}
              />

              <Pencil size={17} />

            </div>

          </div>

          <div className="profile-field">

            <label htmlFor="profile-email">
              Email address
            </label>

            <div className="profile-input readonly">

              <Mail size={20} />

              <input
                id="profile-email"
                value={user?.email || ""}
                readOnly
              />

            </div>

          </div>

          <p className="profile-note">
            Your display name is used across
            your Rishi AI workspace.
          </p>

          <div className="profile-buttons">

            <button
              type="button"
              className="profile-cancel"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="profile-save"
              disabled={loading}
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="auth-loader"
                  />

                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />

                  Save changes
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </dialog>
  );
}

export default ProfileModal;