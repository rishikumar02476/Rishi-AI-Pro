import { motion } from "framer-motion";

import "../styles/LoadingScreen.css";

function LoadingScreen({
  error = "",
  onRetry,
}) {
  return (
    <div className="app-loading-screen">

      <div className="loading-background"></div>

      <motion.div
        className="loading-content"
        initial={{
          opacity: 0,
          scale: 0.9,
        }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
        transition={{
          duration: 0.4,
        }}
      >

        <div className="loading-robot-container">

          <div className="loading-robot-glow"></div>

          <img
            src="/chatbot.png"
            alt="Rishi AI"
            className="loading-robot"
          />

        </div>

        <h1>
          Rishi <span>AI</span>
        </h1>

        {error ? (
          <>
            <p>{error}</p>

            <button
              className="loading-retry"
              onClick={onRetry}
            >
              Try again
            </button>
          </>
        ) : (
          <>
            <p>Preparing your workspace...</p>

            <div className="loading-progress">

              <div className="loading-progress-bar"></div>

            </div>
          </>
        )}

      </motion.div>

    </div>
  );
}

export default LoadingScreen;