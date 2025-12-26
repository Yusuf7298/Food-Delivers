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

    socket.on("connect", () => {
      console.debug("[socket-admin] connected", socket.id);
    });
    socket.on("disconnect", (reason) => {
      console.debug("[socket-admin] disconnected", reason);
    });
    socket.on("reconnect", (attempt) => {
      console.debug("[socket-admin] reconnected", attempt);
    });
    socket.on("reconnect_attempt", (attempt) => {
      console.debug("[socket-admin] reconnect attempt", attempt);
    });
    socket.on("connect_error", (err) => {
      console.debug("[socket-admin] connect error", err?.message || err);
    });
  }
  return socket;
};
