import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  RotateCcw,
  AlertCircle,
  Square,
  MessageSquare,
  ArrowDown,
} from "lucide-react";

import MessageBubble from "./MessageBubble";

import TypingIndicator from "./TypingIndicator";

import ChatInput from "./ChatInput";

import MarkdownContent from "./MarkdownContent";

import "../styles/ChatWindow.css";

import "../styles/Streaming.css";

function getDateLabel(value) {
  const date = new Date(value || Date.now());

  if (Number.isNaN(date.getTime())) {
    return "Today";
  }

  const today = new Date();

  const yesterday = new Date();

  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today";
  }

  if (
    date.toDateString() === yesterday.toDateString()
  ) {
    return "Yesterday";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function ChatWindow({
  messages = [],
  message,
  setMessage,
  sendMessage,
  loading,
  managingChat,
  saved,
  savePrompt,
  regenerateResponse,
  stopGenerating,
  chatError,
  chatTitle,
  streamingText = "",
}) {
  const scrollRef = useRef(null);

  const autoScrollRef = useRef(true);

  const [showScrollButton, setShowScrollButton] =
    useState(false);

  const handleScroll = () => {
    const box = scrollRef.current;
    if (!box) return;
    const atBottom = box.scrollHeight - box.clientHeight - box.scrollTop <= 2;
    autoScrollRef.current = atBottom;
    setShowScrollButton(!atBottom);
  };

  const scrollToBottom = () => {
    const box = scrollRef.current;
    if (!box) return;
    autoScrollRef.current = true;
    box.scrollTop = box.scrollHeight;
    setShowScrollButton(false);
  };

  // Follow new text only while the reader is at the bottom.
  useLayoutEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    function follow() {
      if (autoScrollRef.current) box.scrollTop = box.scrollHeight;
    }
    follow();
    const observer = new ResizeObserver(follow);
    observer.observe(box);
    observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const box = scrollRef.current;
    if (box && autoScrollRef.current) box.scrollTop = box.scrollHeight;
  }, [messages, streamingText, loading, chatError]);

  const handleSend = (...args) => {
    autoScrollRef.current = true;

    setShowScrollButton(false);

    return sendMessage(...args);
  };

  const handleRegenerate = () => {
    autoScrollRef.current = true;

    setShowScrollButton(false);

    return regenerateResponse();
  };

  return (
    <div className="chat-window">
      {chatTitle && (
        <div className="current-chat-heading">
          <MessageSquare size={17} />

          <span>{chatTitle}</span>
        </div>
      )}

      <div
        className="chat-scroll"
        ref={scrollRef}
        onScroll={handleScroll}
      >
        <div className="chat-messages">
          {messages.map((item, index) => {
            const currentDate = getDateLabel(
              item.createdAt
            );

            const previousDate =
              index > 0
                ? getDateLabel(
                    messages[index - 1].createdAt
                  )
                : null;

            const showDate =
              index === 0 ||
              currentDate !== previousDate;

            return (
              <Fragment key={item.id || item._id || index}>
                {showDate && (
                  <div className="message-date-label">
                    <span></span>

                    {currentDate}

                    <span></span>
                  </div>
                )}

                <MessageBubble
                  message={item}
                  isLast={index === messages.length - 1}
                  regenerateResponse={handleRegenerate}
                  loading={
                    loading ||
                    managingChat ||
                    Boolean(chatError)
                  }
                />
              </Fragment>
            );
          })}

          {loading && !streamingText && (
            <TypingIndicator />
          )}

          {loading && streamingText && (
            <div className="message-row ai-row streaming-row">
              <img
                src="/chatbot.png"
                alt="Rishi AI"
                className="message-robot"
              />

              <div className="message-body">
                <div className="message-header">
                  <span className="message-name">
                    Rishi AI
                  </span>

                  <span className="real-ai-badge">
                    AI
                  </span>

                  <span className="streaming-status">
                    <span className="streaming-status-dot"></span>

                    Generating
                  </span>
                </div>

                <div
                  className="message-content ai-message live-stream-content"
                  aria-busy="true"
                >
                  <MarkdownContent
                    content={streamingText}
                    streaming={true}
                  />

                  <span
                    className="streaming-cursor"
                    aria-hidden="true"
                  ></span>
                </div>
              </div>
            </div>
          )}

          {chatError && !loading && (
            <div
              className="ai-error-card"
              role="alert"
            >
              <div className="ai-error-icon">
                <AlertCircle size={23} />
              </div>

              <div className="ai-error-content">
                <h4>Response interrupted</h4>

                <p>{chatError}</p>

                <button
                  type="button"
                  className="retry-response-btn"
                  onClick={handleRegenerate}
                  disabled={managingChat}
                >
                  <RotateCcw size={16} />

                  Try again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="chat-bottom">
        {showScrollButton && (
          <button
            type="button"
            className="scroll-bottom-btn"
            onMouseDown={(event) => event.preventDefault()}
            onClick={scrollToBottom}
            aria-label="Scroll to latest message"
          >
            <ArrowDown size={20} />
          </button>
        )}

        {loading && (
          <div className="stop-response-container">
            <button
              type="button"
              className="stop-response-btn"
              onClick={stopGenerating}
            >
              <Square
                size={13}
                fill="currentColor"
              />

              Stop generating
            </button>
          </div>
        )}

        <ChatInput
          message={message}
          setMessage={setMessage}
          sendMessage={handleSend}
          loading={loading || managingChat}
          saved={saved}
          savePrompt={savePrompt}
        />

        <p className="chat-disclaimer">
          Rishi AI can make mistakes. Verify important
          information.
        </p>
      </div>
    </div>
  );
}

export default ChatWindow;