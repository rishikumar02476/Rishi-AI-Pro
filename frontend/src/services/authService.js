import api from "./api";

// REGISTER USER

export const registerUser = async (userData) => {
  const response = await api.post(
    "/auth/register",
    userData
  );

  return response.data;
};

// LOGIN USER

export const loginUser = async (userData) => {
  const response = await api.post(
    "/auth/login",
    userData
  );

  return response.data;
};

// GET CURRENT USER

export const getCurrentUser = async () => {
  const response = await api.get(
    "/auth/me"
  );

  return response.data;
};

// UPDATE PROFILE

export const updateUserProfile = async (data) => {
  const response = await api.patch(
    "/auth/profile",
    data
  );

  return response.data;
};

// LOGOUT USER

export const logoutUser = async () => {
  const response = await api.post(
    "/auth/logout"
  );

  return response.data;
};