import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  X,
  Trash2,
  Pencil,
  Archive,
  ArchiveRestore,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import "../styles/ChatManagement.css";

function ChatManagementModal({
  action,
  chat,
  onClose,
  onConfirm,
  loading,
}) {
  const dialogRef = useRef(null);

  const [title, setTitle] = useState(
    chat.title
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  const config = {
    rename: {
      icon: Pencil,

      title: "Rename conversation",

      description:
        "Give your conversation a new title.",

      button: "Save changes",
    },

    delete: {
      icon: Trash2,

      title: "Delete conversation?",

      description:
        "This conversation and all its messages will be permanently deleted.",

      button: "Delete chat",
    },

    archive: {
      icon: chat.isArchived
        ? ArchiveRestore
        : Archive,

      title: chat.isArchived
        ? "Restore conversation?"
        : "Archive conversation?",

      description: chat.isArchived
        ? "This conversation will return to your chat history."
        : "This conversation will move to Archived Chats. You can restore it later.",

      button: chat.isArchived
        ? "Restore"
        : "Archive",
    },
  };

  const selected = config[action];

  const Icon = selected.icon;

  function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    if (action === "rename") {
      if (!title.trim()) {
        toast.error("Enter a chat title");

        return;
      }

      if (title.trim() === chat.title) {
        toast("No changes to save");

        return;
      }
    }

    onConfirm(title.trim());
  }

  return (
    <dialog
      ref={dialogRef}
      className="management-modal"
      aria-labelledby="management-title"
      onCancel={(event) => {
        if (loading) {
          event.preventDefault();

        } else {
          onClose();
        }
      }}
      onClick={(event) => {
        if (
          event.target === dialogRef.current &&
          !loading
        ) {
          onClose();
        }
      }}
    >

      <form
        className="management-content"
        onSubmit={handleSubmit}
      >

        <button
          type="button"
          className="management-close"
          onClick={onClose}
          disabled={loading}
          aria-label="Close"
        >
          <X size={21} />
        </button>

        <div
          className={`management-icon ${
            action === "delete"
              ? "danger-icon"
              : ""
          }`}
        >
          <Icon size={30} />
        </div>

        <h2 id="management-title">
          {selected.title}
        </h2>

        <p>{selected.description}</p>

        {action === "rename" ? (

          <div className="rename-field">

            <label htmlFor="rename-title">
              Conversation title
            </label>

            <input
              id="rename-title"
              autoFocus
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              maxLength={100}
              disabled={loading}
              placeholder="Enter conversation title"
            />

            <small>
              {title.length}/100
            </small>

          </div>

        ) : (

          <div className="selected-chat-title">
            {chat.title}
          </div>

        )}

        <div className="management-buttons">

          <button
            type="button"
            className="management-cancel"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className={`management-confirm ${
              action === "delete"
                ? "danger-confirm"
                : ""
            }`}
          >

            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="loading-icon"
                />

                Processing...
              </>
            ) : (
              selected.button
            )}

          </button>

        </div>

      </form>

    </dialog>
  );
}

export default ChatManagementModal;