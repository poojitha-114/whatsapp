const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

const messages = [];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // send old messages
  socket.emit("message_history", messages);

  socket.on("send_message", (msg) => {
    messages.push(msg);
    socket.broadcast.emit("receive_message", msg); // IMPORTANT
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});
