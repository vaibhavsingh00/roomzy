import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { Message } from "../models/Message.js";
import { User } from "../models/User.js";

function conversationId(a: string, b: string): string {
  return [a, b].sort().join("_");
}

export function initSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: { origin: env.CLIENT_URL, credentials: true },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token as string;
      if (!token) return next(new Error("Unauthorized"));
      const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
      const user = await User.findById(payload.sub);
      if (!user) return next(new Error("Unauthorized"));
      socket.data.userId = user._id.toString();
      socket.data.userName = user.name;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const userId = socket.data.userId as string;
    socket.join(`user:${userId}`);

    socket.on("join_conversation", (otherUserId: string) => {
      const convId = conversationId(userId, otherUserId);
      socket.join(`conv:${convId}`);
    });

    socket.on("send_message", async (data: { receiverId: string; body: string; listingId?: string }) => {
      const convId = conversationId(userId, data.receiverId);
      const message = await Message.create({
        conversationId: convId,
        senderId: userId,
        receiverId: data.receiverId,
        body: data.body,
        listingId: data.listingId,
      });

      const payload = {
        id: message._id,
        conversationId: convId,
        senderId: userId,
        receiverId: data.receiverId,
        body: data.body,
        listingId: data.listingId,
        createdAt: message.createdAt,
      };

      io.to(`conv:${convId}`).emit("new_message", payload);
      io.to(`user:${data.receiverId}`).emit("notification", {
        type: "message",
        message: payload,
      });
    });

    socket.on("mark_read", async (data: { messageId: string }) => {
      await Message.findByIdAndUpdate(data.messageId, { readAt: new Date() });
    });
  });

  return io;
}
