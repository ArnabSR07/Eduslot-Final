import axios from "axios";

const BASE_URL = "http://localhost:3000/api/auth";

// LOGIN
export const loginUser = async (email, password) => {
  const response = await axios.post(`${BASE_URL}/login`, {
    email,
    password,
  });

  return response.data;
};

// REGISTER
export const registerUser = async (userData) => {
  const response = await axios.post(`${BASE_URL}/register`, userData);

  return response.data;
};

// GOOGLE REGISTER
export const googleRegister = async (userData) => {
  const response = await axios.post(`${BASE_URL}/google-register`, userData);

  return response.data;
};

// LOGOUT
export const logoutUser = () => {
  localStorage.removeItem("token");

  localStorage.removeItem("user");
};
