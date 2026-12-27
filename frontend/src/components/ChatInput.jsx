import { useEffect, useRef, useState } from "react";

import {
  ArrowUp,
  Bookmark,
  BookmarkCheck,
  Paperclip,
  Mic,
  MicOff,
  LoaderCircle,
  X,
  FileText,
  Sparkles,
  Trash2,
} from "lucide-react";

import toast from "react-hot-toast";

import "../styles/ChatInput.css";

const MAX_LENGTH = 10000;

function ChatInput({
  message,
  setMessage,
  savePrompt,
  saved = [],
  sendMessage,
  loading = false,
}) {
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  const [listening, setListening] = useState(false);

  const [file, setFile] = useState(null);

  const isSaved = saved.includes(message.trim());

  // Automatically resize message box

  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    textarea.style.height =
      Math.min(textarea.scrollHeight, 190) + "px";
  }, [message]);

  // Stop microphone when component closes

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // Handle message typing

  function handleChange(e) {
    setMessage(e.target.value);
  }

  // Send message

  function handleSend() {
    if (loading || listening) return;

    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    if (message.length > MAX_LENGTH) {
      toast.error("Message is too long");
      return;
    }

    sendMessage();

    setFile(null);
  }

  // Keyboard shortcuts

  function handleKeyDown(e) {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.nativeEvent.isComposing
    ) {
      e.preventDefault();

      handleSend();
    }
  }

  // Save prompt

  function handleBookmark() {
    if (!message.trim()) {
      toast.error("Write a message first");
      return;
    }

    if (isSaved) {
      toast("Prompt already saved");
      return;
    }

    savePrompt();

    toast.success("Prompt saved successfully");
  }

  // Clear input

  function clearMessage() {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }

    setMessage("");
    setFile(null);
    setListening(false);

    textareaRef.current?.focus();
  }

  // File attachment

  async function handleFileUpload(e) {
    const selectedFile = e.target.files?.[0];

    e.target.value = "";

    if (!selectedFile) return;

    const allowedExtensions = [
      "txt",
      "csv",
      "js",
      "jsx",
      "json",
      "py",
      "cpp",
      "java",
      "html",
      "css",
      "md",
      "sql",
    ];

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      toast.error("Please select a text or code file");
      return;
    }

    if (selectedFile.size > 100 * 1024) {
      toast.error("Maximum file size is 100 KB");
      return;
    }

    try {
      const content = await selectedFile.text();

      const attachment =
        `\n\nFile: ${selectedFile.name}\n\n${content}`;

      const combinedMessage = message + attachment;

      if (combinedMessage.length > MAX_LENGTH) {
        toast.error("File content exceeds 10,000 characters");
        return;
      }

      setFile({
        name: selectedFile.name,
        size: (selectedFile.size / 1024).toFixed(1),
        attachment,
      });

      setMessage(combinedMessage);

      toast.success("File content added");

      textareaRef.current?.focus();
    } catch {
      toast.error("Unable to read the file");
    }
  }

  // Remove attachment

  function removeFile() {
    if (!file) return;

    setMessage((previous) =>
      previous.replace(file.attachment, "")
    );

    setFile(null);
  }

  // Voice typing

  function startVoiceTyping() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Voice typing is unavailable. Try Chrome.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new SpeechRecognition();

    recognitionRef.current = recognition;

    recognition.lang = "en-IN";

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      const transcript =
        event.results[0][0].transcript;

      setMessage((previous) =>
        `${previous} ${transcript}`
          .trim()
          .slice(0, MAX_LENGTH)
      );
    };

    recognition.onerror = (event) => {
      setListening(false);

      if (event.error !== "aborted") {
        toast.error(
          "Voice input failed. Check microphone permission."
        );
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
    } catch {
      toast.error("Unable to start microphone");
    }
  }

  const canSend =
    message.trim().length > 0 &&
    !loading &&
    !listening &&
    message.length <= MAX_LENGTH;

  return (
    <div className="composer-wrapper">

      <div
        className={`composer ${
          listening ? "listening-mode" : ""
        }`}
      >

        {/* FILE PREVIEW */}

        {file && (
          <div className="attachment-preview">

            <div className="attachment-icon">
              <FileText size={23} />
            </div>

            <div className="attachment-info">

              <h4>{file.name}</h4>

              <p>{file.size} KB</p>

            </div>

            <button
              className="remove-attachment"
              onClick={removeFile}
              aria-label="Remove attachment"
            >
              <X size={17} />
            </button>

          </div>
        )}

        {/* VOICE INDICATOR */}

        {listening && (
          <div className="voice-indicator">

            <div className="voice-wave">
              {Array.from({ length: 15 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    animationDelay: `${i * 0.07}s`,
                  }}
                />
              ))}
            </div>

            <p>Listening...</p>

            <button
              onClick={startVoiceTyping}
              aria-label="Stop listening"
            >
              <MicOff size={19} />
            </button>

          </div>
        )}

        {/* MESSAGE INPUT */}

        <textarea
          id="chat-input"
          ref={textareaRef}
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Ask Rishi AI anything..."
          maxLength={MAX_LENGTH}
          rows={1}
          aria-label="Message Rishi AI"
        />

        {/* TOOLBAR */}

        <div className="composer-bottom">

          <div className="composer-left">

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".txt,.csv,.js,.jsx,.json,.py,.cpp,.java,.html,.css,.md,.sql"
              hidden
            />

            <button
              className="composer-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={Boolean(file) || loading}
              title="Attach text or code file"
              aria-label="Attach file"
            >
              <Paperclip size={21} />
            </button>

            <button
              className={`composer-btn ${
                isSaved ? "bookmarked" : ""
              }`}
              onClick={handleBookmark}
              title="Save prompt"
              aria-label="Save prompt"
            >
              {isSaved ? (
                <BookmarkCheck size={21} />
              ) : (
                <Bookmark size={21} />
              )}
            </button>

            {message.length > 0 && (
              <button
                className="composer-btn clear-btn"
                onClick={clearMessage}
                title="Clear message"
                aria-label="Clear message"
              >
                <Trash2 size={19} />
              </button>
            )}

            <div className="composer-divider"></div>

            <div className="composer-model">
              <Sparkles size={16} />
              <span>Rishi AI</span>
            </div>

          </div>

          <div className="composer-right">

            {message.length > 0 && (
              <span
                className={`character-count ${
                  message.length > 9000
                    ? "count-warning"
                    : ""
                }`}
              >
                {message.length}/10000
              </span>
            )}

            <button
              className={`composer-btn ${
                listening ? "mic-active" : ""
              }`}
              onClick={startVoiceTyping}
              disabled={loading}
              title="Voice typing"
              aria-label="Voice typing"
            >
              {listening ? (
                <MicOff size={22} />
              ) : (
                <Mic size={22} />
              )}
            </button>

            <button
              className={`send-btn ${
                canSend ? "ready" : ""
              }`}
              onClick={handleSend}
              disabled={!canSend}
              aria-label="Send message"
              title="Send message"
            >
              {loading ? (
                <LoaderCircle
                  size={23}
                  className="loading-icon"
                />
              ) : (
                <ArrowUp
                  size={25}
                  strokeWidth={2.5}
                />
              )}
            </button>

          </div>

        </div>

      </div>

      {/* KEYBOARD SHORTCUTS */}

      <div className="composer-hints">

        <span>
          <kbd>Enter</kbd> Send
        </span>

        <span>
          <kbd>Shift</kbd> + <kbd>Enter</kbd> New line
        </span>

      </div>

    </div>
  );
}

export default ChatInput;