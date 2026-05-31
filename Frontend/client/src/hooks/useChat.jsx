import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useSocket } from "../contexts/SocketContext";
import { getUserChats, getChatMessages } from "../api/chatApi";
import { completeAppointment } from "../api/appointmentApi";

export const useChat = (currentUser) => {
  const { socket, isConnected } = useSocket();
  const [searchParams] = useSearchParams();
  const chatIdParam = searchParams.get("chatId");

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const typingTimeoutRef = useRef(null);

  // Fetch all active chats for user
  const fetchChats = useCallback(async () => {
    try {
      setLoadingChats(true);
      const data = await getUserChats();
      const loadedChats = data.chats || [];
      setChats(loadedChats);

      // Auto-select chat from query parameter if available
      if (chatIdParam && loadedChats.length > 0) {
        const match = loadedChats.find((c) => c._id === chatIdParam);
        if (match) {
          setActiveChat(match);
        }
      }
    } catch (error) {
      console.error("Failed to load chats:", error);
    } finally {
      setLoadingChats(false);
    }
  }, [chatIdParam]);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  // Load message history and join room when active chat room changes
  useEffect(() => {
    if (!activeChat) {
      setMessages([]);
      return;
    }

    const loadMessages = async () => {
      try {
        setLoadingMessages(true);
        const data = await getChatMessages(activeChat._id);
        setMessages(data.messages || []);
      } catch (error) {
        console.error("Failed to load messages:", error);
      } finally {
        setLoadingMessages(false);
      }
    };

    loadMessages();

    if (socket && isConnected) {
      socket.emit("join-chat", { chatId: activeChat._id });
    }
  }, [activeChat, socket, isConnected]);

  // Listen to Socket.io events
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (message) => {
      // Append if it's the currently active chat room
      if (activeChat && message.chat === activeChat._id) {
        setMessages((prev) => [...prev, message]);
      }

      // Update last message in the sidebar chat list
      setChats((prevChats) =>
        prevChats
          .map((c) =>
            c._id === message.chat
              ? {
                  ...c,
                  lastMessage: message,
                  updatedAt: new Date().toISOString(),
                }
              : c
          )
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      );
    };

    const handleUserTyping = ({ chatId, username }) => {
      if (
        activeChat &&
        chatId === activeChat._id &&
        username !== currentUser?.name
      ) {
        setTypingUser(username);
      }
    };

    const handleSessionEnded = ({ chatId, username }) => {
      if (activeChat && chatId === activeChat._id) {
        setActiveChat((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            appointment: {
              ...prev.appointment,
              status: "completed",
            },
          };
        });

        setMessages((prev) => [
          ...prev,
          {
            _id: `system-${Date.now()}`,
            text: `Mentorship session has been marked as completed by ${username || "user"}.`,
            sender: { name: "System", role: "system" },
            createdAt: new Date().toISOString(),
          },
        ]);
      }

      setChats((prevChats) =>
        prevChats.map((c) =>
          c._id === chatId
            ? {
                ...c,
                appointment: {
                  ...c.appointment,
                  status: "completed",
                },
              }
            : c
        )
      );
    };

    socket.on("receive-message", handleReceiveMessage);
    socket.on("user-typing", handleUserTyping);
    socket.on("session-ended", handleSessionEnded);

    return () => {
      socket.off("receive-message", handleReceiveMessage);
      socket.off("user-typing", handleUserTyping);
      socket.off("session-ended", handleSessionEnded);
    };
  }, [socket, activeChat, currentUser]);

  const sendMessage = (text) => {
    if (!socket || !activeChat || !text.trim()) return;

    socket.emit("send-message", {
      chatId: activeChat._id,
      text: text.trim(),
    });
  };

  const handleTyping = () => {
    if (!socket || !activeChat || !currentUser) return;

    socket.emit("typing", {
      chatId: activeChat._id,
      username: currentUser.name,
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop-typing", {
        chatId: activeChat._id,
      });
    }, 1500);
  };

  const endSession = async () => {
    if (!activeChat || !activeChat.appointment || !currentUser) return;
    try {
      const appointmentId = activeChat.appointment._id || activeChat.appointment;
      await completeAppointment(appointmentId);

      if (socket) {
        socket.emit("complete-session", {
          chatId: activeChat._id,
          username: currentUser.name,
        });
      }
    } catch (error) {
      console.error("Failed to complete session:", error);
      alert(error.response?.data?.message || "Failed to complete session");
    }
  };

  return {
    chats,
    activeChat,
    setActiveChat,
    messages,
    sendMessage,
    handleTyping,
    isConnected,
    typingUser,
    loadingChats,
    loadingMessages,
    endSession,
    refreshChats: fetchChats,
  };
};