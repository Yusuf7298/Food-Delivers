import { Server } from "socket.io";

let ioInstance;

const defaultOrigins = [
  "http://localhost:5173", // customer Vite
  "http://localhost:5174", // admin Vite
  "http://localhost:3000", // fallback  {django = 127.0.0.1, raeat-vite = 5173,5174, nodejs = 3000}
];

export const initSocket = (httpServer) => {
  const originList = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map((item) => item.trim())
    : defaultOrigins;

  ioInstance = new Server(httpServer, {
    cors: {
      origin: originList,
      methods: ["GET", "POST"],
    },
  });

  ioInstance.on("connection", (socket) => {
    socket.on("join-order", (orderId) => {
      if (!orderId) return;
      socket.join(`order:${orderId}`);
    });

    socket.on("leave-order", (orderId) => {
      if (!orderId) return;
      socket.leave(`order:${orderId}`);
    });

    socket.on("join-admin", () => {
      socket.join("admins");
    });
  });

  return ioInstance;
};

export const getIO = () => {
  if (!ioInstance) {
    throw new Error("Socket.io not initialized");
  }
  return ioInstance;
};

export const emitOrderStatus = (orderId, payload) => {
  if (!ioInstance || !orderId) return;
  ioInstance.to(`order:${orderId}`).emit("order-status-updated", payload);
};

export const emitNewOrder = (payload) => {
  if (!ioInstance) return;
  ioInstance.to("admins").emit("order-created", payload);
};
