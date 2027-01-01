require("dotenv").config({ path: ".env.local" });

const { createServer } = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const crypto = require("crypto");

const httpServer = createServer();

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Private API: Emit Notification
httpServer.on("request", async (req, res) => {
  if (req.url !== "/emit") return;

  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    res.writeHead(405);
    return res.end(
      JSON.stringify({ success: false, message: "Method not allowed." }),
    );
  }

  try {
    const receivedSecret = req.headers["x-socket-secret"];
    const expectedSecret = process.env.SOCKET_SERVER_SECRET;

    if (!expectedSecret || !receivedSecret) {
      res.writeHead(401);
      return res.end(
        JSON.stringify({ success: false, message: "Unauthorized." }),
      );
    }

    const receivedBuffer = Buffer.from(receivedSecret);
    const expectedBuffer = Buffer.from(expectedSecret);

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      res.writeHead(401);
      return res.end(
        JSON.stringify({ success: false, message: "Unauthorized." }),
      );
    }

    let body = "";

    for await (const chunk of req) {
      body += chunk;

      if (body.length > 10_000) {
        res.writeHead(413);
        return res.end(
          JSON.stringify({ success: false, message: "Payload too large." }),
        );
      }
    }

    const { userId, notification } = JSON.parse(body);

    if (!mongoose.Types.ObjectId.isValid(userId) || !notification) {
      res.writeHead(400);
      return res.end(
        JSON.stringify({ success: false, message: "Invalid payload." }),
      );
    }

    console.log("Emitting Notification To:", userId);

    io.to(`user:${userId}`).emit("notification:new", notification);

    res.writeHead(200);
    return res.end(
      JSON.stringify({ success: true, message: "Notification emitted." }),
    );
  } catch (error) {
    console.error("Notification Emit Error:", error.message);

    res.writeHead(400);
    return res.end(
      JSON.stringify({ success: false, message: "Invalid request." }),
    );
  }
});

// MongoDB Connection
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(process.env.MONGODB_URI);

  console.log("MongoDB Connected Successfully");
}

// Socket Authentication
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication token required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      !decoded.userId ||
      decoded.purpose !== "socket" ||
      decoded.tokenVersion === undefined
    ) {
      return next(new Error("Invalid socket token"));
    }

    await connectDB();

    const user = await mongoose.connection
      .collection("userjobnexas")
      .findOne(
        { _id: new mongoose.Types.ObjectId(decoded.userId) },
        { projection: { isActive: 1, tokenVersion: 1, role: 1 } },
      );

    if (!user || !user.isActive) {
      return next(new Error("User not found or inactive"));
    }

    if (Number(decoded.tokenVersion) !== Number(user.tokenVersion ?? 0)) {
      return next(new Error("Session expired. Please login again."));
    }

    socket.user = {
      id: decoded.userId,
      role: user.role,
    };

    next();
  } catch (error) {
    console.error("Socket Authentication Error:", error.message);
    next(new Error("Socket authentication failed"));
  }
});

// Socket Connection
io.on("connection", (socket) => {
  console.log("Authenticated User Connected:", socket.user.id);

  socket.join(`user:${socket.user.id}`);

  socket.on("disconnect", () => {
    console.log("User Disconnected:", socket.user.id);
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Socket.IO Server running on port ${PORT}`);
});
