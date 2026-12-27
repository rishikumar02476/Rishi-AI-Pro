import {
  useEffect,
  useState,
} from "react";

import {
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Bookmark,
  MessageSquare,
  Settings,
  Trash2,
  X,
  Moon,
  Sun,
  ChevronDown,
  LogOut,
  UserRound,
  History,
  RefreshCw,
  Pin,
  Archive,
  ArrowLeft,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

import {
  renameChat,
  deleteChat,
  pinChat,
  archiveChat,
  getArchivedChats,
} from "../services/chatService";

import LogoutModal from "./LogoutModal";

import ProfileModal from "./ProfileModal";

import ChatActions from "./ChatActions";

import ChatManagementModal from "./ChatManagementModal";

import "../styles/Sidebar.css";

import "../styles/ChatHistory.css";

import "../styles/ChatManagement.css";

function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  newChat,
  saved = [],
  selectPrompt,
  deletePrompt,
  lightMode,
  setLightMode,
  chats = [],
  activeChatId,
  openChat,
  historyLoading,
  historyError,
  reloadChats,
  onChatManaged,
  chatBusy,
  setManagingChat,
}) {
  const {
    user,
    initials,
    checkAuth,
  } = useAuth();

  const [search, setSearch] =
    useState("");

  const [settings, setSettings] =
    useState(false);

  const [showLogout, setShowLogout] =
    useState(false);

  const [showProfile, setShowProfile] =
    useState(false);

  const [showSaved, setShowSaved] =
    useState(false);

  const [showArchived, setShowArchived] =
    useState(false);

  const [archivedChats, setArchivedChats] =
    useState([]);

  const [archiveLoading, setArchiveLoading] =
    useState(false);

  const [archiveError, setArchiveError] =
    useState("");

  const [modal, setModal] =
    useState(null);

  const [actionLoading, setActionLoading] =
    useState(false);

  // FETCH ARCHIVED CHATS

  async function loadArchived(signal) {
    setArchiveLoading(true);

    setArchiveError("");

    try {
      const data = await getArchivedChats(signal);

      if (signal?.aborted) return;

      setArchivedChats(data.chats || []);

    } catch (error) {
      if (signal?.aborted) return;

      if (error.response?.status === 401) {
        await checkAuth();

        return;
      }

      setArchiveError(
        "Unable to load archived chats"
      );

    } finally {
      if (!signal?.aborted) {
        setArchiveLoading(false);
      }
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    loadArchived(controller.signal);

    return () => {
      controller.abort();
    };
  }, []);

  // SEARCH PROMPTS

  const filteredPrompts = saved.filter(
    (item) =>
      item.toLowerCase().includes(
        search.toLowerCase()
      )
  );

  // FILTER CONVERSATIONS

  const sourceChats = showArchived
    ? archivedChats
    : chats;

  const filteredChats = sourceChats.filter(
    (chat) =>
      chat.title.toLowerCase().includes(
        search.trim().toLowerCase()
      )
  );

  // GROUP CONVERSATIONS

  const groups = {
    Pinned: [],

    Today: [],

    Yesterday: [],

    "Previous 7 Days": [],

    "Older Chats": [],
  };

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);

  yesterday.setDate(
    yesterday.getDate() - 1
  );

  const lastWeek = new Date(today);

  lastWeek.setDate(
    lastWeek.getDate() - 7
  );

  for (const chat of filteredChats) {
    const date = new Date(chat.updatedAt);

    if (chat.isPinned) {
      groups.Pinned.push(chat);

    } else if (date >= today) {
      groups.Today.push(chat);

    } else if (date >= yesterday) {
      groups.Yesterday.push(chat);

    } else if (date >= lastWeek) {
      groups["Previous 7 Days"].push(chat);

    } else {
      groups["Older Chats"].push(chat);
    }
  }

  // NEW CHAT

  function handleNewChat() {
    setSearch("");

    setShowArchived(false);

    newChat();
  }

  // MANAGE CONVERSATIONS

  async function performAction(
    action,
    chat,
    title = ""
  ) {
    if (actionLoading || chatBusy) {
      toast("Please wait for the current request.");

      return;
    }

    setActionLoading(true);

    setManagingChat(true);

    try {
      let result;

      if (action === "rename") {
        result = await renameChat(
          chat._id,

          title,

          chat.revision
        );
      }

      if (action === "delete") {
        result = await deleteChat(
          chat._id,

          chat.revision
        );
      }

      if (action === "pin") {
        result = await pinChat(
          chat._id,

          !chat.isPinned,

          chat.revision
        );
      }

      if (action === "archive") {
        result = await archiveChat(
          chat._id,

          !chat.isArchived,

          chat.revision
        );
      }

      onChatManaged(action, chat, result);

      setModal(null);

      toast.success(result.message);

      if (
        action === "archive" ||
        chat.isArchived
      ) {
        await loadArchived();
      }

    } catch (error) {
      if (error.response?.status === 401) {
        await checkAuth();

        return;
      }

      toast.error(
        error.displayMessage ||
        "Unable to update conversation"
      );

      if (error.response?.status === 409) {
        setModal(null);

        reloadChats();

        loadArchived();
      }

    } finally {
      setActionLoading(false);

      setManagingChat(false);
    }
  }

  function handleAction(action, chat) {
    if (action === "pin") {
      performAction(action, chat);

      return;
    }

    setModal({
      action,
      chat,
    });
  }

  function refreshHistory() {
    if (showArchived) {
      loadArchived();

    } else {
      reloadChats();
    }
  }

  const currentLoading = showArchived
    ? archiveLoading
    : historyLoading;

  const currentError = showArchived
    ? archiveError
    : historyError;

  return (
    <>
      <aside
        className={`sidebar ${
          collapsed && !mobileOpen
            ? "collapsed"
            : ""
        } ${mobileOpen ? "mobile-open" : ""}`}
      >

        {/* BRANDING */}

        <div className="sidebar-header">

          <div className="sidebar-brand">

            <img
              src="/chatbot.png"
              alt="Rishi AI"
              className="sidebar-robot"
            />

            <div className="brand-info">

              <h2>Rishi AI</h2>

              <span>PRO</span>

            </div>

          </div>

          <button
            className="collapse-btn"
            onClick={() =>
              setCollapsed(!collapsed)
            }
            aria-label="Toggle sidebar"
          >

            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}

          </button>

          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={23} />
          </button>

        </div>

        {/* NEW CHAT */}

        <button
          className="new-chat-btn"
          onClick={handleNewChat}
          disabled={actionLoading}
        >

          <Plus size={22} />

          <span>New chat</span>

        </button>

        {/* SEARCH */}

        <div className="sidebar-search">

          <Search size={18} />

          <input
            placeholder="Search chats and prompts"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}

        </div>

        <div className="sidebar-scroll">

          {/* SAVED PROMPTS */}

          <section className="saved-section">

            <button
              className="saved-section-button"
              onClick={() =>
                setShowSaved(!showSaved)
              }
            >

              <Bookmark size={18} />

              <span>Saved prompts</span>

              <small>
                {filteredPrompts.length}
              </small>

              <ChevronDown
                size={16}
                className={
                  showSaved ? "rotate-icon" : ""
                }
              />

            </button>

            {(showSaved || search) && (

              <div className="saved-prompt-list">

                {filteredPrompts.length === 0 ? (

                  <p className="empty-sidebar">
                    No saved prompts
                  </p>

                ) : (

                  filteredPrompts.map((item) => (

                    <div
                      className="saved-item"
                      key={item}
                    >

                      <button
                        className="saved-text"
                        onClick={() =>
                          selectPrompt(item)
                        }
                        title={item}
                      >
                        {item}
                      </button>

                      <button
                        className="delete-prompt"
                        onClick={() =>
                          deletePrompt(item)
                        }
                        aria-label="Delete saved prompt"
                      >
                        <Trash2 size={15} />
                      </button>

                    </div>

                  ))

                )}

              </div>
            )}

          </section>

          {/* ARCHIVED CHATS */}

          <div className="archive-section">

            <button
              className={`archive-trigger ${
                showArchived
                  ? "archive-active"
                  : ""
              }`}
              onClick={() => {
                setShowArchived(!showArchived);

                setSearch("");

                if (!showArchived) {
                  loadArchived();
                }
              }}
              disabled={actionLoading}
            >

              {showArchived ? (
                <ArrowLeft size={18} />
              ) : (
                <Archive size={18} />
              )}

              <span>
                {showArchived
                  ? "Back to chats"
                  : "Archived chats"}
              </span>

              {!showArchived && (
                <small>
                  {archivedChats.length}
                </small>
              )}

            </button>

          </div>

          {/* HISTORY HEADER */}

          <div className="history-header">

            <div>

              <History size={18} />

              <span>
                {showArchived
                  ? "Archived chats"
                  : "Chat history"}
              </span>

            </div>

            <button
              onClick={refreshHistory}
              disabled={
                currentLoading ||
                actionLoading ||
                chatBusy
              }
              title="Refresh history"
              aria-label="Refresh history"
            >

              <RefreshCw
                size={16}
                className={
                  currentLoading
                    ? "history-spinning"
                    : ""
                }
              />

            </button>

          </div>

          {/* LOADING */}

          {currentLoading && (

            <div className="history-skeleton">

              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="history-skeleton-item"
                />
              ))}

            </div>

          )}

          {/* ERROR */}

          {!currentLoading && currentError && (

            <div className="history-empty">

              <p>{currentError}</p>

              <button
                className="history-retry"
                onClick={refreshHistory}
              >
                Try again
              </button>

            </div>

          )}

          {/* EMPTY HISTORY */}

          {!currentLoading &&
            !currentError &&
            filteredChats.length === 0 && (

              <div className="history-empty">

                <div className="history-empty-icon">
                  <MessageSquare size={23} />
                </div>

                <h4>
                  {search
                    ? "No results found"
                    : showArchived
                    ? "No archived chats"
                    : "No conversations yet"}
                </h4>

                <p>
                  {showArchived
                    ? "Archived conversations appear here."
                    : "Start a conversation with Rishi AI."}
                </p>

              </div>

            )}

          {/* CONVERSATIONS */}

          {!currentLoading &&
            !currentError &&
            Object.entries(groups).map(
              ([groupName, groupChats]) => {

                if (!groupChats.length) {
                  return null;
                }

                return (
                  <div
                    className="history-group"
                    key={groupName}
                  >

                    <div className="history-group-title">

                      <span>{groupName}</span>

                      <small>
                        {groupChats.length}
                      </small>

                    </div>

                    {groupChats.map((chat) => (

                      <div
                        key={chat._id}
                        className={`manage-chat-row ${
                          activeChatId === chat._id
                            ? "selected"
                            : ""
                        }`}
                      >

                        <button
                          className="history-chat-item"
                          disabled={actionLoading}
                          onClick={() => {
                            if (showArchived) {
                              handleAction(
                                "archive",
                                chat
                              );

                            } else {
                              openChat(chat._id);
                            }
                          }}
                          title={chat.title}
                        >

                          <div className="history-chat-icon">

                            {chat.isPinned ? (
                              <Pin size={17} />
                            ) : showArchived ? (
                              <Archive size={17} />
                            ) : (
                              <MessageSquare
                                size={17}
                              />
                            )}

                          </div>

                          <div className="history-chat-info">

                            <h4>{chat.title}</h4>

                            <p>
                              {chat.lastMessage}
                            </p>

                          </div>

                        </button>

                        <ChatActions
                          chat={chat}
                          onAction={handleAction}
                          disabled={
                            actionLoading ||
                            chatBusy
                          }
                          lightMode={lightMode}
                        />

                      </div>

                    ))}

                  </div>
                );
              }
            )}

        </div>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          {settings && (

            <div className="settings-box">

              <button
                onClick={() => {
                  setSettings(false);

                  setShowProfile(true);
                }}
              >

                <UserRound size={18} />

                <span>My Profile</span>

              </button>

              <button
                onClick={() =>
                  setLightMode(!lightMode)
                }
              >

                {lightMode ? (
                  <Moon size={18} />
                ) : (
                  <Sun size={18} />
                )}

                <span>
                  {lightMode
                    ? "Dark mode"
                    : "Light mode"}
                </span>

              </button>

            </div>
          )}

          <button
            className="settings-btn"
            onClick={() => {
              if (collapsed) {
                setCollapsed(false);
              }

              setSettings(!settings);
            }}
          >

            <Settings size={21} />

            <span>Settings</span>

            <ChevronDown
              size={16}
              className={
                settings ? "rotate-icon" : ""
              }
            />

          </button>

          <button
            className="sidebar-logout"
            onClick={() => setShowLogout(true)}
          >

            <LogOut size={20} />

            <span>Log out</span>

          </button>

          <button
            className="sidebar-profile"
            onClick={() => setShowProfile(true)}
          >

            <div className="profile-image">
              {initials}
            </div>

            <div className="profile-details">

              <h4>{user?.name}</h4>

              <p>{user?.email}</p>

            </div>

          </button>

        </div>

      </aside>

      {modal && (
        <ChatManagementModal
          action={modal.action}
          chat={modal.chat}
          loading={actionLoading}
          onClose={() => setModal(null)}
          onConfirm={(title) =>
            performAction(
              modal.action,
              modal.chat,
              title
            )
          }
        />
      )}

      {showLogout && (
        <LogoutModal
          onClose={() => setShowLogout(false)}
        />
      )}

      {showProfile && (
        <ProfileModal
          onClose={() => setShowProfile(false)}
        />
      )}

    </>
  );
}

export default Sidebar;