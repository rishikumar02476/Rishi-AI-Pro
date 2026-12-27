import {
  useEffect,
  useRef,
  useState,
} from "react";

import toast from "react-hot-toast";

import { useAuth } from "./context/AuthContext";

import {
  sendChatMessage,
  getAllChats,
  getSingleChat,
} from "./services/chatService";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ChatWindow from "./components/ChatWindow";

import "./App.css";
import "./styles/AIResponse.css";
import "./styles/ChatHistory.css";
import "./styles/ChatManagement.css";
import "./styles/Streaming.css";

// FORMAT MESSAGE

function formatMessage(item) {
  return {
    ...item,

    id: item._id || item.id,

    time: new Date(
      item.createdAt
    ).toLocaleTimeString("en-IN", {
      hour: "2-digit",

      minute: "2-digit",
    }),
  };
}

// SORT CHAT HISTORY

function sortChats(chats) {
  return [...chats].sort((a, b) => {
    if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
      return Number(b.isPinned) -
        Number(a.isPinned);
    }

    return (
      new Date(b.updatedAt) -
      new Date(a.updatedAt)
    );
  });
}

function App() {
  // The keyboard can pan the visual viewport without resizing the layout.
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const root = document.getElementById("root");
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (Math.abs(view.scale - 1) > 0.01) return;
        root.style.setProperty("--visible-height", view.height + "px");
        root.style.setProperty("--visible-top", view.offsetTop + "px");
        const field = document.activeElement;
        const home = field?.closest(".home");
        if (home && field.id === "chat-input") {
          const bottom = field.getBoundingClientRect().bottom;
          const overflow = bottom - home.getBoundingClientRect().bottom;
          if (overflow > 0) home.scrollTop += overflow + 12;
        }
      });
    };
    update();
    view.addEventListener("resize", update);
    view.addEventListener("scroll", update);
    return () => {
      cancelAnimationFrame(frame);
      view.removeEventListener("resize", update);
      view.removeEventListener("scroll", update);
      root.style.removeProperty("--visible-height");
      root.style.removeProperty("--visible-top");
    };
  }, []);

  const { user, checkAuth } = useAuth();

  const [collapsed, setCollapsed] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messages, setMessages] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [streamingText, setStreamingText] =
    useState("");

  const [chatError, setChatError] =
    useState("");

  const [chats, setChats] =
    useState([]);

  const [activeChat, setActiveChat] =
    useState(null);

  const [historyLoading, setHistoryLoading] =
    useState(true);

  const [openingChat, setOpeningChat] =
    useState(false);

  const [historyError, setHistoryError] =
    useState("");

  const [managingChat, setManagingChat] =
    useState(false);

  const requestRef = useRef(null);

  const historyRef = useRef(null);

  const openRef = useRef(null);

  const retryRef = useRef(null);

  const frameRef = useRef(null);

  const streamBuffer = useRef("");

  const promptKey =
    `rishi-prompts-${user._id}`;

  const themeKey =
    `rishi-theme-${user._id}`;

  const activeChatKey =
    `rishi-active-chat-${user._id}`;

  // THEME

  const [lightMode, setLightMode] = useState(
    () => {
      const theme =
        localStorage.getItem(themeKey);

      if (theme) {
        return theme === "light";
      }

      return user?.preferences?.theme === "light";
    }
  );

  // SAVED PROMPTS

  const [saved, setSaved] = useState(() => {
    try {
      const data = JSON.parse(
        localStorage.getItem(promptKey) || "[]"
      );

      return Array.isArray(data)
        ? data.filter(
            (item) => typeof item === "string"
          )
        : [];

    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      themeKey,

      lightMode ? "light" : "dark"
    );
  }, [lightMode, themeKey]);

  useEffect(() => {
    localStorage.setItem(
      promptKey,

      JSON.stringify(saved)
    );
  }, [saved, promptKey]);

  // RESET STREAM BUFFER

  function resetStream() {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);

      frameRef.current = null;
    }

    streamBuffer.current = "";

    setStreamingText("");
  }

  // HANDLE AUTHENTICATION ERROR

  async function handleApiError(error) {
    if (error.response?.status === 401) {
      toast.error("Session expired");

      await checkAuth();

      return true;
    }

    return false;
  }

  // LOAD CHAT HISTORY

  async function loadChats(restore = false) {
    historyRef.current?.abort();

    const controller = new AbortController();

    historyRef.current = controller;

    setHistoryLoading(true);

    setHistoryError("");

    try {
      const response = await getAllChats(
        controller.signal
      );

      if (controller.signal.aborted) return;

      const chatList = response.chats || [];

      setChats(sortChats(chatList));

      if (restore) {
        const storedId =
          localStorage.getItem(activeChatKey);

        const exists = chatList.some(
          (chat) => chat._id === storedId
        );

        if (storedId && exists) {
          await openChat(storedId);

        } else {
          localStorage.removeItem(activeChatKey);
        }
      }

    } catch (error) {
      if (controller.signal.aborted) return;

      if (await handleApiError(error)) return;

      setHistoryError(
        "Unable to load conversations"
      );

    } finally {
      if (historyRef.current === controller) {
        historyRef.current = null;

        setHistoryLoading(false);
      }
    }
  }

  // OPEN EXISTING CHAT

  async function openChat(chatId) {
    if (requestRef.current || managingChat) {
      toast("Wait for the response or stop generating.");

      return;
    }

    openRef.current?.abort();

    const controller = new AbortController();

    openRef.current = controller;

    setOpeningChat(true);

    setMobileOpen(false);

    try {
      const response = await getSingleChat(
        chatId,

        controller.signal
      );

      if (controller.signal.aborted) return;

      const chat = response.chat;

      setActiveChat({
        _id: chat._id,

        title: chat.title,

        revision: chat.revision,
      });

      setMessages(
        chat.messages.map(formatMessage)
      );

      setMessage("");

      setChatError("");

      resetStream();

      retryRef.current = null;

      localStorage.setItem(
        activeChatKey,

        chat._id
      );

    } catch (error) {
      if (controller.signal.aborted) return;

      if (await handleApiError(error)) return;

      toast.error(
        error.displayMessage ||
        "Unable to open conversation"
      );

      if (error.response?.status === 404) {
        localStorage.removeItem(activeChatKey);
      }

    } finally {
      if (openRef.current === controller) {
        openRef.current = null;

        setOpeningChat(false);
      }
    }
  }

  // INITIAL SETUP

  useEffect(() => {
    loadChats(true);

    function handleKey(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    window.addEventListener(
      "keydown",

      handleKey
    );

    return () => {
      historyRef.current?.abort();

      openRef.current?.abort();

      requestRef.current?.abort();

      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }

      window.removeEventListener(
        "keydown",

        handleKey
      );
    };
  }, []);

  // CLEAR CURRENT CHAT

  function clearCurrentChat() {
    localStorage.removeItem(activeChatKey);

    setActiveChat(null);

    setMessages([]);

    setMessage("");

    setLoading(false);

    setOpeningChat(false);

    setChatError("");

    retryRef.current = null;

    resetStream();
  }

  // NEW CHAT

  function newChat() {
    if (managingChat) return;

    openRef.current?.abort();

    openRef.current = null;

    requestRef.current?.abort();

    requestRef.current = null;

    clearCurrentChat();

    setMobileOpen(false);

    loadChats(false);

    requestAnimationFrame(() => {
      document
        .getElementById("chat-input")
        ?.focus({ preventScroll: true });
    });
  }

  // CHAT MANAGEMENT

  function handleChatManaged(
    action,
    oldChat,
    result
  ) {
    const updatedChat = result.chat;

    historyRef.current?.abort();

    historyRef.current = null;

    setHistoryLoading(false);

    setHistoryError("");

    if (
      action === "delete" ||
      updatedChat?.isArchived
    ) {
      setChats((previous) =>
        previous.filter(
          (chat) => chat._id !== oldChat._id
        )
      );

      if (activeChat?._id === oldChat._id) {
        clearCurrentChat();
      }

      return;
    }

    if (updatedChat) {
      setChats((previous) => {
        const remaining = previous.filter(
          (chat) =>
            chat._id !== updatedChat._id
        );

        return sortChats([
          updatedChat,

          ...remaining,
        ]);
      });

      if (
        activeChat?._id === updatedChat._id
      ) {
        const current = {
          _id: updatedChat._id,

          title: updatedChat.title,

          revision: updatedChat.revision,
        };

        setActiveChat(current);

        if (retryRef.current) {
          retryRef.current.currentChat = current;
        }
      }
    }
  }

  // SAVED PROMPTS

  function savePrompt() {
    const text = message.trim();

    if (!text || saved.includes(text)) {
      return;
    }

    setSaved((previous) => [
      text,

      ...previous,
    ]);
  }

  function deletePrompt(text) {
    setSaved((previous) =>
      previous.filter(
        (item) => item !== text
      )
    );

    toast.success("Prompt deleted");
  }

  function selectPrompt(text) {
    setMessage(text);

    setMobileOpen(false);

    document
      .getElementById("chat-input")
      ?.focus({ preventScroll: true });
  }

  // UPDATE SIDEBAR

  function updateChatList(chat) {
    setChats((previous) => {
      const remaining = previous.filter(
        (item) => item._id !== chat._id
      );

      return sortChats([
        chat,

        ...remaining,
      ]);
    });
  }

  // ====================================
  // REAL TIME STREAMING REQUEST
  // ====================================

  async function requestAI({
    text,
    previousMessages,
    regenerate = false,
    currentChat,
    pendingMessage,
    originalMessages,
  }) {
    if (
      requestRef.current ||
      managingChat
    ) {
      return;
    }

    const controller = new AbortController();

    requestRef.current = controller;

    retryRef.current = {
      text,

      previousMessages,

      regenerate,

      currentChat,

      pendingMessage,

      originalMessages,
    };

    resetStream();

    setLoading(true);

    setChatError("");

    setMessages([
      ...previousMessages,

      pendingMessage,
    ]);

    try {
      const response = await sendChatMessage(
        text,

        currentChat?._id || null,

        currentChat?.revision ?? null,

        regenerate,

        controller.signal,

        // RECEIVE AI TEXT LIVE

        (chunk) => {
          if (
            controller.signal.aborted ||
            requestRef.current !== controller
          ) {
            return;
          }

          streamBuffer.current += chunk;

          if (frameRef.current === null) {
            frameRef.current =
              requestAnimationFrame(() => {
                frameRef.current = null;

                if (
                  requestRef.current === controller
                ) {
                  setStreamingText(
                    streamBuffer.current
                  );
                }
              });
          }
        }
      );

      if (controller.signal.aborted) return;

      const {
        chat,
        userMessage,
        reply,
      } = response.data;

      const savedUserMessage =
        formatMessage(userMessage);

      const savedAIMessage =
        formatMessage(reply);

      setActiveChat({
        _id: chat._id,

        title: chat.title,

        revision: chat.revision,
      });

      localStorage.setItem(
        activeChatKey,

        chat._id
      );

      setMessages([
        ...previousMessages,

        savedUserMessage,

        savedAIMessage,
      ]);

      historyRef.current?.abort();

      historyRef.current = null;

      setHistoryLoading(false);

      setHistoryError("");

      updateChatList(chat);

      retryRef.current = null;

      resetStream();

    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      resetStream();

      if (regenerate && originalMessages) {
        setMessages(originalMessages);
      }

      if (await handleApiError(error)) return;

      const status = error.response?.status;

      let errorMessage =
        error.displayMessage ||
        "Connection interrupted. Please retry.";

      if (status === 429) {
        errorMessage =
          "AI usage limit reached. Try again later.";
      }

      if (status === 503) {
        errorMessage =
          "AI service is temporarily unavailable.";
      }

      if (status === 504) {
        errorMessage =
          "AI response timed out.";
      }

      if (status === 409) {
        errorMessage =
          "Conversation changed. Reopen it from history.";

        loadChats(false);
      }

      setChatError(errorMessage);

      toast.error(errorMessage);

    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;

        setLoading(false);
      }
    }
  }

  // SEND MESSAGE

  async function sendMessage() {
    const text = message.trim();

    if (
      !text ||
      loading ||
      openingChat ||
      managingChat ||
      requestRef.current
    ) {
      return;
    }

    if (text.length > 10000) {
      toast.error(
        "Maximum 10,000 characters allowed"
      );

      return;
    }

    const previousMessages =
      messages[messages.length - 1]?.role === "user"
        ? messages.slice(0, -1)
        : [...messages];

    const now = new Date();

    const pendingMessage = {
      id: crypto.randomUUID(),

      role: "user",

      content: text,

      createdAt: now.toISOString(),

      time: now.toLocaleTimeString(
        "en-IN",

        {
          hour: "2-digit",

          minute: "2-digit",
        }
      ),
    };

    setMessage("");

    await requestAI({
      text,

      previousMessages,

      pendingMessage,

      regenerate: false,

      currentChat: activeChat,

      originalMessages: messages,
    });
  }

  // REGENERATE RESPONSE

  async function regenerateResponse() {
    if (
      loading ||
      requestRef.current ||
      managingChat
    ) {
      return;
    }

    if (retryRef.current) {
      await requestAI(retryRef.current);

      return;
    }

    const lastMessage =
      messages[messages.length - 1];

    const previousUser =
      messages[messages.length - 2];

    if (
      lastMessage?.role !== "assistant" ||
      previousUser?.role !== "user" ||
      !activeChat
    ) {
      return;
    }

    await requestAI({
      text: previousUser.content,

      previousMessages: messages.slice(0, -2),

      pendingMessage: previousUser,

      regenerate: true,

      currentChat: activeChat,

      originalMessages: messages,
    });
  }

  // STOP STREAMING

  function stopGenerating() {
    const pending = retryRef.current;

    requestRef.current?.abort();

    requestRef.current = null;

    if (
      pending?.regenerate &&
      pending.originalMessages
    ) {
      setMessages(pending.originalMessages);
    }

    resetStream();

    setLoading(false);

    setChatError(
      "Generation stopped. You can retry this question."
    );
  }

  // ====================================
  // MAIN INTERFACE
  // ====================================

  return (
    <div
      className={`app ${
        lightMode ? "light" : ""
      }`}
    >

      {mobileOpen && (
        <button
          className="mobile-overlay"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        newChat={newChat}
        saved={saved}
        selectPrompt={selectPrompt}
        deletePrompt={deletePrompt}
        lightMode={lightMode}
        setLightMode={setLightMode}
        chats={chats}
        activeChatId={activeChat?._id}
        openChat={openChat}
        historyLoading={historyLoading}
        historyError={historyError}
        reloadChats={() => loadChats(false)}
        onChatManaged={handleChatManaged}
        chatBusy={
          loading ||
          openingChat ||
          historyLoading
        }
        setManagingChat={setManagingChat}
      />

      <div className="workspace">

        <Navbar
          setMobileOpen={setMobileOpen}
          lightMode={lightMode}
          setLightMode={setLightMode}
          newChat={newChat}
        />

        {openingChat ||
        (historyLoading && !messages.length) ? (

          <div className="opening-chat-screen">

            <img
              src="/chatbot.png"
              alt="Rishi AI"
            />

            <h3>
              Loading your conversations...
            </h3>

            <div className="history-loader"></div>

          </div>

        ) : messages.length === 0 ? (

          <Home
            message={message}
            setMessage={setMessage}
            savePrompt={savePrompt}
            saved={saved}
            sendMessage={sendMessage}
            loading={loading || managingChat}
          />

        ) : (

          <ChatWindow
            messages={messages}
            message={message}
            setMessage={setMessage}
            sendMessage={sendMessage}
            loading={loading}
            managingChat={managingChat}
            saved={saved}
            savePrompt={savePrompt}
            regenerateResponse={regenerateResponse}
            stopGenerating={stopGenerating}
            chatError={chatError}
            chatTitle={activeChat?.title}
            streamingText={streamingText}
          />

        )}

      </div>

    </div>
  );
}

export default App;