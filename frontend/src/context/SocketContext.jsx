import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocketContext = () => useContext(SocketContext);

export const SocketContextProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUser, setOnlineUser] = useState([]);
  const { authUser } = useAuth();

  useEffect(() => {
    if (!authUser) {
      // If no user, disconnect socket
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Initialize socket
    const newSocket = io("http://localhost:3000", {
      query: { userId: authUser._id },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      withCredentials: true, // important if backend uses cookies
    });

    setSocket(newSocket);

    // Listen for online users
    newSocket.on("getOnlineUsers", (users) => {
      setOnlineUser(users);
    });

    // Example: typing events (safe because using newSocket)
    newSocket.on("typing", ({ from }) => {
      console.log(`${from} is typing`);
      // setIsTyping(true) -- implement in your chat component
    });

    newSocket.on("stopTyping", ({ from }) => {
      console.log(`${from} stopped typing`);
      // setIsTyping(false)
    });

    // Cleanup on unmount or authUser change
    return () => {
      newSocket.off("getOnlineUsers");
      newSocket.off("typing");
      newSocket.off("stopTyping");
      newSocket.disconnect();
    };
  }, [authUser]);

  return (
    <SocketContext.Provider value={{ socket, onlineUser }}>
      {children}
    </SocketContext.Provider>
  );
};