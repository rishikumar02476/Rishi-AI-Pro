import {
  useEffect,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import {
  MoreHorizontal,
  Pencil,
  Trash2,
  Pin,
  PinOff,
  Archive,
  ArchiveRestore,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import "../styles/ChatManagement.css";

function ChatActions({
  chat,
  onAction,
  disabled,
  lightMode,
}) {
  const [open, setOpen] = useState(false);

  const [position, setPosition] = useState({
    top: 0,
    left: 0,
  });

  const triggerRef = useRef(null);

  const menuRef = useRef(null);

  function toggleMenu(event) {
    event.stopPropagation();

    if (open) {
      setOpen(false);
      return;
    }

    const rect =
      triggerRef.current.getBoundingClientRect();

    const menuWidth = 210;

    const menuHeight = 220;

    let top = rect.bottom + 7;

    if (
      top + menuHeight > window.innerHeight
    ) {
      top = rect.top - menuHeight;
    }

    const left = Math.max(
      10,

      Math.min(
        rect.right - menuWidth,

        window.innerWidth - menuWidth - 10
      )
    );

    setPosition({
      top: Math.max(10, top),

      left,
    });

    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;

    function closeOutside(event) {
      if (
        !menuRef.current?.contains(event.target) &&
        !triggerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function closeMenu() {
      setOpen(false);
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);

        triggerRef.current?.focus();
      }
    }

    document.addEventListener(
      "pointerdown",
      closeOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    window.addEventListener(
      "resize",
      closeMenu
    );

    window.addEventListener(
      "scroll",
      closeMenu,
      true
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        closeOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );

      window.removeEventListener(
        "resize",
        closeMenu
      );

      window.removeEventListener(
        "scroll",
        closeMenu,
        true
      );
    };
  }, [open]);

  function selectAction(action) {
    setOpen(false);

    onAction(action, chat);
  }

  return (
    <>
      <button
        ref={triggerRef}
        className="chat-more-button"
        onClick={toggleMenu}
        disabled={disabled}
        aria-label="Conversation options"
        aria-expanded={open}
      >
        <MoreHorizontal size={19} />
      </button>

      {createPortal(
        <AnimatePresence>

          {open && (
            <motion.div
              ref={menuRef}
              className={`chat-actions-menu ${
                lightMode ? "actions-light" : ""
              }`}
              style={{
                top: position.top,

                left: position.left,
              }}
              initial={{
                opacity: 0,
                y: -7,
                scale: 0.96,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
              }}
              transition={{
                duration: 0.16,
              }}
            >

              <button
                onClick={() =>
                  selectAction("rename")
                }
              >

                <Pencil size={17} />

                Rename

              </button>

              {!chat.isArchived && (
                <button
                  onClick={() =>
                    selectAction("pin")
                  }
                >

                  {chat.isPinned ? (
                    <PinOff size={17} />
                  ) : (
                    <Pin size={17} />
                  )}

                  {chat.isPinned
                    ? "Unpin chat"
                    : "Pin chat"}

                </button>
              )}

              <button
                onClick={() =>
                  selectAction("archive")
                }
              >

                {chat.isArchived ? (
                  <ArchiveRestore size={17} />
                ) : (
                  <Archive size={17} />
                )}

                {chat.isArchived
                  ? "Restore chat"
                  : "Archive chat"}

              </button>

              <div className="chat-menu-divider"></div>

              <button
                className="delete-chat-option"
                onClick={() =>
                  selectAction("delete")
                }
              >

                <Trash2 size={17} />

                Delete chat

              </button>

            </motion.div>
          )}

        </AnimatePresence>,

        document.body
      )}
    </>
  );
}

export default ChatActions;