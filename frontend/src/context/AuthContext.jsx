import { createContext, useContext, useState, useEffect } from "react";

// 1️⃣ Create Auth Context
export const AuthContext = createContext();

// 2️⃣ Custom hook to use Auth context
export const useAuth = () => {
  return useContext(AuthContext);
};

// 3️⃣ Provider component
export const AuthContextProvider = ({ children }) => {
  // Load user from localStorage initially
  const [authUser, setAuthUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("chatapp");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error("Failed to parse auth user from localStorage", error);
      return null;
    }
  });

  // Automatically persist changes to localStorage
  useEffect(() => {
    if (authUser) {
      localStorage.setItem("chatapp", JSON.stringify(authUser));
    } else {
      localStorage.removeItem("chatapp");
    }
  }, [authUser]);

  // Optional: logout function
  const logout = () => {
    setAuthUser(null);
  };

  return (
    <AuthContext.Provider value={{ authUser, setAuthUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};