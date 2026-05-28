const Chat = require("../models/chat");
const Message = require("../models/message");
const Appointment = require("../models/appointment");

// GET USER CHATS
const getUserChats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find chats where the current user is a participant
    const chats = await Chat.find({ participants: userId })
      .populate({
        path: "participants",
        select: "name email role",
      })
      .populate({
        path: "appointment",
        populate: [
          {
            path: "student",
            populate: { path: "user", select: "name email" },
          },
          {
            path: "teacher",
            populate: { path: "user", select: "name email" },
          },
        ],
      })
      .sort({ updatedAt: -1 });

    // Fetch the last message for each chat
    const chatsWithLastMessage = await Promise.all(
      chats.map(async (chat) => {
        const lastMessage = await Message.findOne({ chat: chat._id })
          .populate("sender", "name email role")
          .sort({ createdAt: -1 });

        return {
          ...chat.toObject(),
          lastMessage: lastMessage || null,
        };
      })
    );

    res.status(200).json({
      success: true,
      chats: chatsWithLastMessage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET CHAT MESSAGES
const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    // Verify user is a participant
    if (!chat.participants.includes(userId.toString())) {
      return res.status(403).json({
        success: false,
        message: "You are not a participant in this chat",
      });
    }

    const messages = await Message.find({ chat: chatId })
      .populate("sender", "name email role")
      .sort({ createdAt: 1 }); // chronological order

    res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET OR CREATE CHAT FOR AN APPOINTMENT
const getOrCreateChat = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const userId = req.user._id;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID is required",
      });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({ appointment: appointmentId })
      .populate("participants", "name email role");

    if (chat) {
      const isParticipant = chat.participants.some(
        (p) => p._id.toString() === userId.toString()
      );
      if (!isParticipant) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to view this chat",
        });
      }
      return res.status(200).json({
        success: true,
        chat,
      });
    }

    // Find the appointment
    const appointment = await Appointment.findById(appointmentId)
      .populate({
        path: "student",
        populate: { path: "user" },
      })
      .populate({
        path: "teacher",
        populate: { path: "user" },
      });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Chats can only be initiated for approved appointments",
      });
    }

    const studentUser = appointment.student.user;
    const teacherUser = appointment.teacher.user;

    if (!studentUser || !teacherUser) {
      return res.status(404).json({
        success: false,
        message: "Student or Teacher user profile is missing",
      });
    }

    // Verify authorized access
    if (
      studentUser._id.toString() !== userId.toString() &&
      teacherUser._id.toString() !== userId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized for this appointment",
      });
    }

    // Create the chat room
    chat = await Chat.create({
      appointment: appointmentId,
      participants: [studentUser._id, teacherUser._id],
    });

    const populatedChat = await Chat.findById(chat._id)
      .populate("participants", "name email role");

    res.status(201).json({
      success: true,
      chat: populatedChat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getUserChats,
  getChatMessages,
  getOrCreateChat,
};
