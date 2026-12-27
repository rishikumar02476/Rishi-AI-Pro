import {
  Menu,
  Moon,
  Sun,
  SquarePen,
  Sparkles,
} from "lucide-react";

import ProfileDropdown from "./ProfileDropdown";

import "../styles/Navbar.css";

function Navbar({
  setMobileOpen,
  lightMode,
  setLightMode,
  newChat,
}) {
  return (
    <header className="navbar">

      <div className="nav-left">

        <button
          className="nav-button menu-button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open sidebar"
        >
          <Menu size={24} />
        </button>

        <div className="nav-model">

          <img
            src="/chatbot.png"
            alt="Rishi AI"
            className="navbar-robot"
          />

          <span>Rishi AI</span>

        </div>

        <div className="gemini-model-badge">

          <Sparkles size={14} />

          <span>Gemini</span>

        </div>

      </div>

      <div className="nav-right">

        <button
          className="nav-button"
          onClick={() => setLightMode(!lightMode)}
          title="Change appearance"
          aria-label="Change appearance"
        >

          {lightMode ? (
            <Moon size={21} />
          ) : (
            <Sun size={21} />
          )}

        </button>

        <button
          className="nav-button"
          onClick={newChat}
          title="New chat"
          aria-label="New chat"
        >
          <SquarePen size={21} />
        </button>

        <div className="nav-divider"></div>

        <ProfileDropdown
          lightMode={lightMode}
          setLightMode={setLightMode}
        />

      </div>

    </header>
  );
}

export default Navbar;