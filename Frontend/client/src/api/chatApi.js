import axios from "axios";

const BASE_URL = "https://eduslot-final.onrender.com/api/chats";

// GET USER CHATS
export const getUserChats = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(BASE_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// GET CHAT MESSAGES
export const getChatMessages = async (chatId) => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${BASE_URL}/${chatId}/messages`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// GET OR CREATE CHAT BY APPOINTMENT ID
export const getOrCreateChat = async (appointmentId) => {
  const token = localStorage.getItem("token");
  const response = await axios.post(
    BASE_URL,
    { appointmentId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return response.data;
};
