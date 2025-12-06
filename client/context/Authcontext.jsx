import { createContext, useState, useEffect } from "react";
import axios from 'axios';
import { toast } from "react-hot-toast";
import { io } from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [authUser, setAuthUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const checkAuth = async () => {
    try {
      const { data } = await axios.get("/api/auth/check");
      if (data.success) {
        setAuthUser(data.user);
        connectSocket(data.user);
      } else {
        // If check fails, clear token
        localStorage.removeItem("token");
        setToken(null);
      }
    } catch (error) {
      console.error("Auth check error:", error);
      // Clear invalid token
      localStorage.removeItem("token");
      setToken(null);
      setAuthUser(null);
    }
  };

  const login = async (state, credentials) => {
    setIsLoading(true);
    try {
      const endpoint = state === 'signup' ? 'signup' : 'login';
      console.log(`Attempting ${endpoint} with:`, { ...credentials, password: '***' });
      
      const { data } = await axios.post(`/api/auth/${endpoint}`, credentials);
      
      console.log('Response:', data);
      
      if (data.success) {
        // Set token first
        const newToken = data.token;
        localStorage.setItem("token", newToken);
        setToken(newToken);
        
        // Set axios header
        axios.defaults.headers.common["token"] = newToken;
        
        // Set user data
        setAuthUser(data.userData);
        
        // Connect socket
        connectSocket(data.userData);
        
        toast.success(data.message);
      } else {
        toast.error(data.message || "Authentication failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Authentication failed. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      setToken(null);
      setAuthUser(null);
      setOnlineUsers([]);
      axios.defaults.headers.common["token"] = null;
      toast.success("Logged out successfully");
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  };

  const updateProfile = async (body) => {
    try {
      const { data } = await axios.put("/api/auth/update-profile", body);
      if (data.success) {
        setAuthUser(data.user);
        toast.success("Profile updated successfully");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["token"] = token;
      checkAuth();
    }
    
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [token]);

  const connectSocket = (userData) => {
    if (!userData || socket?.connected) return;
    
    try {
      const newSocket = io(backendUrl, {
        query: {
          userId: userData._id,
        },
        transports: ['websocket', 'polling']
      });
      
      newSocket.on('connect', () => {
        console.log('Socket connected');
      });
      
      newSocket.on("getOnlineUsers", (userIds) => {
        console.log('Online users:', userIds);
        setOnlineUsers(userIds);
      });

      newSocket.on("connect_error", (error) => {
        console.error("Socket connection error:", error);
      });
      
      setSocket(newSocket);
    } catch (error) {
      console.error("Socket connection failed:", error);
    }
  };

  const value = {
    axios,
    authUser,
    onlineUsers,
    socket,
    login,
    logout,
    updateProfile,
    checkAuth,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};