const { createServer } = require("node:http");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { Server } = require("socket.io");
const connectDB = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const studentRoutes = require("./routes/studentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const chatRoutes = require("./routes/chatRoutes");
const jwt = require("jsonwebtoken");
const Chat = require("./models/chat");
const Message = require("./models/message");
const passport = require("passport");

require("./config/passport");

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: true,
    methods: ["GET", "POST"],
    credentials: true,
  },
});
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// database connection
connectDB();

app.use("/api/auth", authRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);
//to get the TeachersList
app.use("/api/teachers", teacherRoutes);
// to get the availability of teachers
app.use("/api/availability", availabilityRoutes);
//to create, approve, reject appointments and get appointments for teachers and students
app.use("/api/appointments", appointmentRoutes);
//chat routes
app.use("/api/chats", chatRoutes);

// Authenticate Socket connections using JWT
io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  if (!token) {
    return next(new Error("Authentication error: No token provided"));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    socket.userRole = decoded.role;
    next();
  } catch (err) {
    return next(new Error("Authentication error: Invalid token"));
  }
});

io.on("connection", (socket) => {
  console.log(`User connected to socket: ${socket.userId} (${socket.id})`);

  // Handle joining a specific chat room
  socket.on("join-chat", async ({ chatId }) => {
    try {
      if (!chatId) return;

      // Verify that the user is a participant of the chat
      const chat = await Chat.findById(chatId);
      if (!chat) {
        console.error(`Socket join failed: Chat ${chatId} not found`);
        return;
      }

      if (!chat.participants.includes(socket.userId)) {
        console.error(
          `Socket join failed: User ${socket.userId} is not a participant of chat ${chatId}`,
        );
        return;
      }

      // Leave previous rooms if any (except its own socket.id room)
      const currentRooms = Array.from(socket.rooms);
      currentRooms.forEach((room) => {
        if (room !== socket.id) {
          socket.leave(room);
        }
      });

      // Join the chat room
      socket.join(chatId);
      console.log(`User ${socket.userId} joined room ${chatId}`);

      // Emit status that user joined room
      socket
        .to(chatId)
        .emit("user-status", { userId: socket.userId, status: "online" });
    } catch (err) {
      console.error("Error in join-chat event:", err.message);
    }
  });

  // Handle sending a message
  socket.on("send-message", async ({ chatId, text }) => {
    try {
      if (!chatId || !text || !text.trim()) return;

      // Verify chat room and membership
      const chat = await Chat.findById(chatId);
      if (!chat || !chat.participants.includes(socket.userId)) {
        console.error("Unauthorized message send attempt");
        return;
      }

      // Create new message in DB
      const newMessage = await Message.create({
        chat: chatId,
        sender: socket.userId,
        text: text.trim(),
      });

      // Populate sender info
      const populatedMessage = await Message.findById(newMessage._id).populate(
        "sender",
        "name email role",
      );

      // Broadcast message to the chat room
      io.to(chatId).emit("receive-message", populatedMessage);

      // Trigger update on Chat document updatedAt timestamp
      chat.updatedAt = new Date();
      await chat.save();
    } catch (err) {
      console.error("Error in send-message event:", err.message);
    }
  });

  // Handle typing indicators
  socket.on("typing", async ({ chatId, username }) => {
    if (!chatId) return;
    socket.to(chatId).emit("user-typing", { chatId, username });
  });

  socket.on("stop-typing", async ({ chatId }) => {
    if (!chatId) return;
    socket.to(chatId).emit("user-typing", { chatId, username: null });
  });

  // Handle session completion notification
  socket.on("complete-session", ({ chatId, username }) => {
    if (!chatId) return;
    io.to(chatId).emit("session-ended", { chatId, username });
    console.log(`Socket room ${chatId} session completed by ${username}`);
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.userId} (${socket.id})`);
  });
});

app.get("/", (req, res) => {
  res.send("Hello World!");
});

server.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`);
});
