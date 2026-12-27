import { motion } from "framer-motion";

import {
  CodeXml,
  Lightbulb,
  GraduationCap,
  PenLine,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import AIOrb from "../components/AIOrb";
import ChatInput from "../components/ChatInput";

import "../styles/Home.css";

const suggestions = [
  {
    title: "Code",
    description: "Build & debug",
    icon: CodeXml,
    color: "violet",
    prompt: "Help me build a React application.",
  },
  {
    title: "Brainstorm",
    description: "Explore new ideas",
    icon: Lightbulb,
    color: "amber",
    prompt: "Suggest innovative AI project ideas.",
  },
  {
    title: "Learn",
    description: "Understand topics",
    icon: GraduationCap,
    color: "sky",
    prompt: "Teach me machine learning from scratch.",
  },
  {
    title: "Write",
    description: "Create content",
    icon: PenLine,
    color: "emerald",
    prompt: "Help me write a professional email.",
  },
];

function Home({
  message,
  setMessage,
  savePrompt,
  saved,
  sendMessage,
  loading,
}) {
  const { user } = useAuth();

  const firstName =
    user?.name?.trim().split(/\s+/)[0] || "User";

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
      ? "Good afternoon"
      : "Good evening";

  function chooseSuggestion(prompt) {
    setMessage(prompt);

    document.getElementById("chat-input")?.focus();
  }

  return (
    <main className="home">

      <div className="home-glow"></div>

      <div className="home-grid"></div>

      <div className="home-inner">

        <motion.div
          className="home-heading"
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
        >

          <AIOrb />

          <p className="greeting">
            {greeting}, {firstName}
          </p>

          <h1>
            How can I <span>help you?</span>
          </h1>

          <p className="home-subtitle">
            From your first idea to your final line of code.
          </p>

        </motion.div>

        <motion.div
          className="home-composer"
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.15,
          }}
        >

          <ChatInput
            message={message}
            setMessage={setMessage}
            savePrompt={savePrompt}
            saved={saved}
            sendMessage={sendMessage}
            loading={loading}
          />

        </motion.div>

        <div className="quick-prompts">

          {suggestions.map((item, index) => {

            const Icon = item.icon;

            return (
              <motion.button
                key={item.title}
                className="prompt-card"
                initial={{
                  opacity: 0,
                  y: 15,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: 0.25 + index * 0.07,
                }}
                whileHover={{
                  y: -5,
                }}
                whileTap={{
                  scale: 0.97,
                }}
                onClick={() =>
                  chooseSuggestion(item.prompt)
                }
              >

                <div className="prompt-card-top">

                  <div
                    className={`prompt-icon ${item.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="prompt-arrow"
                  />

                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

              </motion.button>
            );
          })}

        </div>

      </div>

      <footer className="home-footer">

        Rishi AI can make mistakes.
        Check important information.

      </footer>

    </main>
  );
}

export default Home;