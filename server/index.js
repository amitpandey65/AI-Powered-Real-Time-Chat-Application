require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
const Message = require("./models/Message");
const { getAIResponse } = require("./services/aiService");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "http://localhost:5173" }
});

app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/auth"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/users", require("./routes/users"));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected ✅"))
  .catch(err => console.error("MongoDB error:", err));

const roomUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join_room", ({ room, username }) => {
    socket.join(room);
    socket.currentRoom = room;
    socket.username = username;

    if (!roomUsers[room]) roomUsers[room] = [];
    const exists = roomUsers[room].find(u => u.username === username);
    if (!exists) {
      roomUsers[room].push({ socketId: socket.id, username });
    }

    io.to(room).emit("room_users", roomUsers[room].map(u => u.username));
  });

  socket.on("send_message", async ({ room, sender, content, replyTo, isDM }) => {
    try {
      // Save user message
      const message = await Message.create({
        room,
        sender,
        content,
        isDM: isDM || false,
        replyTo: replyTo || { sender: null, content: null }
      });
      io.to(room).emit("receive_message", message);

      // Check if message starts with @ai
      if (content.toLowerCase().startsWith("@ai")) {
        const userQuery = content.slice(3).trim();
        if (!userQuery) return;

        // Show AI is typing
        io.to(room).emit("typing", { username: "ChatBot AI 🤖" });

        // Get recent chat history for context
        const chatHistory = await Message.find({ room })
          .sort({ timestamp: -1 })
          .limit(10);

        // Get AI response
        const aiResponse = await getAIResponse(
          userQuery,
          chatHistory.reverse()
        );

        // Stop typing indicator
        io.to(room).emit("stop_typing");

        // Save and send AI message
        const aiMessage = await Message.create({
          room,
          sender: "ChatBot AI 🤖",
          content: aiResponse,
          isDM: isDM || false,
          replyTo: { sender: null, content: null }
        });

        io.to(room).emit("receive_message", aiMessage);
      }

    } catch (err) {
      console.error("Message save error:", err);
      io.to(room).emit("stop_typing");
    }
  });

  // Delete message
  socket.on("delete_message", async ({ messageId, room, username }) => {
    try {
      const message = await Message.findById(messageId);
      if (!message) return;
      if (message.sender !== username) return;
      message.deleted = true;
      message.content = "This message was deleted";
      await message.save();
      io.to(room).emit("message_deleted", {
        messageId,
        content: "This message was deleted"
      });
    } catch (err) {
      console.error("Delete error:", err);
    }
  });

  // DM room join
  socket.on("join_dm", ({ dmRoom, username }) => {
    socket.join(dmRoom);
    console.log(`${username} joined DM room: ${dmRoom}`);
  });

  socket.on("typing", ({ room, username }) => {
    socket.to(room).emit("typing", { username });
  });

  socket.on("stop_typing", ({ room }) => {
    socket.to(room).emit("stop_typing");
  });

  socket.on("leave_room", ({ room, username }) => {
    socket.leave(room);
    if (roomUsers[room]) {
      roomUsers[room] = roomUsers[room].filter(u => u.username !== username);
      io.to(room).emit("room_users", roomUsers[room].map(u => u.username));
    }
  });

  socket.on("disconnect", () => {
    const room = socket.currentRoom;
    if (room && roomUsers[room]) {
      roomUsers[room] = roomUsers[room].filter(u => u.socketId !== socket.id);
      io.to(room).emit("room_users", roomUsers[room].map(u => u.username));
    }
    console.log("User disconnected:", socket.id);
  });
});

server.listen(process.env.PORT || 4000, () =>
  console.log(`Server running on port ${process.env.PORT || 4000} 🚀`)
);