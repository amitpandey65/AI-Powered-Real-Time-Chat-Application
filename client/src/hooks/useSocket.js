import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

let socketInstance = null;

export function useSocket() {
  const socket = useRef(null);

  if (!socketInstance) {
    socketInstance = io(import.meta.env.VITE_API_URL, {
      transports: ["websocket"],
      reconnection: true,
    });
  }

  socket.current = socketInstance;

  useEffect(() => {
    return () => {};
  }, []);

  return socket.current;
}