const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const {
  getUserChats,
  getChatMessages,
  getOrCreateChat,
} = require("../controllers/chatController");

// Get all active chats for user
router.get("/", authMiddleware, getUserChats);

// Get messages for a specific chat
router.get("/:chatId/messages", authMiddleware, getChatMessages);

// Create or fetch a chat room for an appointment
router.post("/", authMiddleware, getOrCreateChat);

module.exports = router;
