import "../styles/TypingIndicator.css";

function TypingIndicator() {
  return (
    <div
      className="typing-container"
      role="status"
    >

      <img
        src="/chatbot.png"
        alt="Rishi AI"
        className="message-robot"
      />

      <div>

        <h4>Rishi AI</h4>

        <div className="typing-animation">

          <div className="typing-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>

          <p className="ai-thinking-text">
            Thinking...
          </p>

        </div>

      </div>

    </div>
  );
}

export default TypingIndicator;