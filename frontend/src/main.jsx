import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { Toaster } from "react-hot-toast";

import "./index.css";

import Preview from "./pages/Preview";

import App from "./App.jsx";

import AuthPage from "./pages/AuthPage.jsx";

import LoadingScreen from "./components/LoadingScreen.jsx";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext.jsx";

import "./styles/PremiumTheme.css";
import "./styles/Responsive.css";

function Main() {
  const {
    user,
    authLoading,
    authError,
    checkAuth,
  } = useAuth();

  if (authLoading) {
    return <LoadingScreen />;
  }

  if (authError) {
    return (
      <LoadingScreen
        error={authError}
        onRetry={checkAuth}
      />
    );
  }

  return user ? (
    <App key={user._id} />
  ) : (
    <AuthPage />
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>

    {document.querySelector('meta[name="app-preview"]') ? <Preview /> : <AuthProvider>
      <Main />
    </AuthProvider>}

    <Toaster
      position="top-center"
      toastOptions={{
        duration: 2500,

        style: {
          background: "#182126",
          color: "#ffffff",

          border: "1px solid #ffffff15",

          borderRadius: "15px",

          padding: "15px 22px",

          fontSize: "14px",
          fontWeight: "600",

          boxShadow:
            "0 10px 35px rgba(0,0,0,0.18)",
        },

        success: {
          iconTheme: {
            primary: "#10b981",
            secondary: "#ffffff",
          },
        },

        error: {
          iconTheme: {
            primary: "#ef4444",
            secondary: "#ffffff",
          },
        },
      }}
    />

  </StrictMode>
);