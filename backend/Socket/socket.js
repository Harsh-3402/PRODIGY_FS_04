import { Server } from "socket.io";
import http from "http";
import express from "express";
import Message from "../Models/messageSchema.js";
const app = express();
const server = http.createServer(app);

// Create socket server
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],
    methods: ["GET", "POST"],
  },
});

// Store online users
const userSocketMap = {};

// Get receiver socket ID
export const getReciverSocketId = (reciverId) => {
  return userSocketMap[reciverId];
};

export const getSenderSocketId = (senderId) => {
  return userSocketMap[senderId];
};

/* =========================
   ⭐ SINGLE CONNECTION BLOCK
========================= */
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  // Save socket
  if (userId) {
    userSocketMap[userId] = socket.id;
  }

  // Send online users
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  /* ⭐ TYPING EVENTS */
  socket.on("typing", ({ to }) => {
    const receiverSocketId = getReciverSocketId(to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("typing", { from: userId });
    }
  });

  socket.on("stopTyping", ({ to }) => {
    const receiverSocketId = getReciverSocketId(to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("stopTyping", { from: userId });
    }
  });

   /* ⭐ DELIVERED */
  socket.on("messageDelivered", async ({ messageId, to }) => {
    await Message.findByIdAndUpdate(messageId, { status: "delivered" });

    const receiverSocketId = getReciverSocketId(to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("messageDelivered", { messageId });
    }
  });

  /* ⭐ SEEN */
  socket.on("messageSeen", async ({ messageId, to }) => {
    await Message.findByIdAndUpdate(messageId, { status: "seen" });

    const receiverSocketId = getReciverSocketId(to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("messageSeen", { messageId });
    }
  });
  // Disconnect
  socket.on("disconnect", () => {
    if (userId) {
      delete userSocketMap[userId];
    }
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { app, io, server };
