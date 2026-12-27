import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  updateUserProfile,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [authLoading, setAuthLoading] =
    useState(true);

  const [authError, setAuthError] =
    useState("");

  const requestId = useRef(0);

  // CHECK EXISTING SESSION

  async function checkAuth() {
    const id = ++requestId.current;

    setAuthLoading(true);

    setAuthError("");

    try {
      const data = await getCurrentUser();

      if (id !== requestId.current) return;

      setUser(data.user);

    } catch (error) {
      if (id !== requestId.current) return;

      const status = error.response?.status;

      if (status === 401 || status === 403) {
        setUser(null);

      } else {
        setAuthError(
          error.displayMessage ||
          "Unable to connect to server"
        );
      }

    } finally {
      if (id === requestId.current) {
        setAuthLoading(false);
      }
    }
  }

  useEffect(() => {
    checkAuth();

    return () => {
      requestId.current += 1;
    };
  }, []);

  // REGISTER

  async function register(formData) {
    const data = await registerUser(formData);

    setUser(data.user);

    return data;
  }

  // LOGIN

  async function login(formData) {
    const data = await loginUser(formData);

    setUser(data.user);

    return data;
  }

  // LOGOUT

  async function logout() {
    try {
      await logoutUser();

    } catch (error) {
      const status = error.response?.status;

      if (status !== 401 && status !== 403) {
        throw error;
      }
    }

    setUser(null);
  }

  // UPDATE PROFILE

  async function updateProfile(name) {
    try {
      const data = await updateUserProfile({
        name,
      });

      setUser(data.user);

      return data;

    } catch (error) {
      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        setUser(null);
      }

      throw error;
    }
  }

  // GENERATE USER INITIALS

  function getInitials(name) {
    if (!name) return "U";

    const words = name.trim().split(/\s+/);

    if (words.length === 1) {
      return words[0].slice(0, 2).toUpperCase();
    }

    return (
      words[0][0] +
      words[words.length - 1][0]
    ).toUpperCase();
  }

  const initials = getInitials(user?.name);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateProfile,
        initials,
        authLoading,
        authError,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}