import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  withCredentials: true,

  timeout: 30000,

  headers: {
    "Content-Type": "application/json",
  },
});

// RESPONSE ERROR HANDLING

api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    if (error.code === "ECONNABORTED") {
      error.displayMessage =
        "Request timed out. Please try again.";

    } else if (!error.response) {
      error.displayMessage =
        "Unable to connect to server. Check backend.";

    } else {
      error.displayMessage =
        error.response.data?.message ||
        "Something went wrong";
    }

    return Promise.reject(error);
  }
);

export default api;