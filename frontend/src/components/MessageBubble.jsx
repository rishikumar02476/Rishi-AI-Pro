import { useEffect, useRef, useState } from "react";

import { motion } from "framer-motion";

import {
  Copy,
  Check,
  RefreshCw,
  Clock3,
  Zap,
  ChevronDown,
  Cpu,
  Download,
  Upload,
  Database,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

import MarkdownContent from "./MarkdownContent";

import "../styles/MessageBubble.css";

function MessageBubble({
  message,
  isLast,
  regenerateResponse,
  loading,
}) {
  const { initials } = useAuth();

  const [copied, setCopied] = useState(false);

  const [showDetails, setShowDetails] = useState(false);

  const timerRef = useRef(null);

  const isUser = message.role === "user";

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(
        message.content || ""
      );

      setCopied(true);

      toast.success("Response copied");

      clearTimeout(timerRef.current);

      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      toast.error("Unable to copy response");
    }
  };

  const details = [
    {
      icon: Cpu,
      label: "AI Model",
      value: message.model || "Gemini",
    },
    {
      icon: Clock3,
      label: "Response Time",
      value:
        typeof message.responseTime === "number"
          ? `${(message.responseTime / 1000).toFixed(2)} s`
          : "—",
    },
    {
      icon: Upload,
      label: "Input Tokens",
      value: message.tokens?.input ?? "—",
    },
    {
      icon: Download,
      label: "Output Tokens",
      value: message.tokens?.output ?? "—",
    },
    {
      icon: Database,
      label: "Total Tokens",
      value: message.tokens?.total ?? "—",
    },
  ];

  return (
    <motion.div
      className={`message-row ${
        isUser ? "user-row" : "ai-row"
      }`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {isUser ? (
        <div className="message-avatar user-avatar">
          {initials || "U"}
        </div>
      ) : (
        <img
          src="/chatbot.png"
          alt="Rishi AI"
          className="message-robot"
        />
      )}

      <div className="message-body">
        <div className="message-header">
          <span className="message-name">
            {isUser ? "You" : "Rishi AI"}
          </span>

          {!isUser && (
            <span className="real-ai-badge">AI</span>
          )}

          <span className="message-time">
            {message.time}
          </span>
        </div>

        <div
          className={`message-content ${
            isUser ? "user-message" : "ai-message"
          }`}
        >
          {isUser ? (
            <p style={{ whiteSpace: "pre-wrap" }}>
              {message.content}
            </p>
          ) : (
            <MarkdownContent
              content={message.content || ""}
            />
          )}
        </div>

        {message.truncated && (
          <p className="response-truncated">
            Response limit reached. Ask Rishi AI to continue.
          </p>
        )}

        {!isUser && (
          <>
            <div className="message-actions">
              <button
                type="button"
                className="message-action-btn"
                onClick={copyMessage}
                title="Copy entire response"
              >
                {copied ? (
                  <Check size={16} />
                ) : (
                  <Copy size={16} />
                )}

                {copied ? "Copied!" : "Copy"}
              </button>

              {isLast && !loading && (
                <button
                  type="button"
                  className="message-action-btn"
                  onClick={regenerateResponse}
                  title="Regenerate response"
                >
                  <RefreshCw size={16} />
                  Regenerate
                </button>
              )}

              <button
                type="button"
                className="message-action-btn"
                aria-expanded={showDetails}
                onClick={() =>
                  setShowDetails(!showDetails)
                }
              >
                <Zap size={16} />

                Details

                <ChevronDown
                  size={15}
                  className={
                    showDetails
                      ? "details-chevron expanded"
                      : "details-chevron"
                  }
                />
              </button>
            </div>

            {showDetails && (
              <motion.div
                className="ai-response-details"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {details.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="ai-detail-item"
                    >
                      <Icon size={18} />

                      <div>
                        <span>{item.label}</span>

                        <strong>{item.value}</strong>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}

export default MessageBubble;