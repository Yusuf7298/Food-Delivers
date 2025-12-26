import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

let socket;

export const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ["websocket"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    // Basic diagnostics (optional): listen for connection lifecycle
    socket.on("connect", () => {
      console.debug("[socket] connected", socket.id);
    });
    socket.on("disconnect", (reason) => {
      console.debug("[socket] disconnected", reason);
    });
    socket.on("reconnect", (attempt) => {
      console.debug("[socket] reconnected", attempt);
    });
    socket.on("reconnect_attempt", (attempt) => {
      console.debug("[socket] reconnect attempt", attempt);
    });
    socket.on("connect_error", (err) => {
      console.debug("[socket] connect error", err?.message || err);
    });
  }
  return socket;
};
