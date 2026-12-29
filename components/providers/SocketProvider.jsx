"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { io } from "socket.io-client";
import { usePathname } from "next/navigation";
import axiosInstance from "@/lib/axios";

const SocketContext = createContext(null);

export function useSocket() {
  return useContext(SocketContext);
}

export default function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const pathname = usePathname();

  useEffect(() => {
    let socketInstance;
    let isMounted = true;

    const connectSocket = async () => {
      try {
        // 1. Get Short-Lived Socket Token
        const response = await axiosInstance.get("/auth/socket-token");

        const socketToken = response.data.socketToken;

        if (!socketToken || !isMounted) {
          return;
        }

        // 2. Connect Socket Server
        socketInstance = io(
          process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000",
          {
            auth: {
              token: socketToken,
            },
            transports: ["websocket", "polling"],
          },
        );

        socketInstance.on("connect", () => {
          console.log("Socket Connected:", socketInstance.id);
        });

        socketInstance.on("connect_error", (error) => {
          console.error("Socket Connection Error:", error.message);
        });

        if (isMounted) {
          setSocket(socketInstance);
        }
      } catch (error) {
        console.log(
          "Socket Connection Skipped:",
          error.response?.data?.message || error.message,
        );
      }
    };

    connectSocket();

    return () => {
      isMounted = false;

      if (socketInstance) {
        socketInstance.disconnect();
      }

      setSocket(null);
    };
  }, [pathname]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}
