import express from "express"
import "dotenv/config"
import cors from "cors"
import { connectDB } from "./lib/db.js"
import http from "http"
import userRouter from "./routes/userRoutes.js"
import messageRouter from "./routes/messageRoutes.js"
import { Server } from "socket.io"

const app = express()
const server = http.createServer(app)

export const io = new Server(server, {
  cors: { 
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST"]
  }
})

export const userSocketMap = {}

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId
  console.log("User connected:", userId)
  
  if (userId && userId !== "undefined") {
    userSocketMap[userId] = socket.id
    io.emit("getOnlineUsers", Object.keys(userSocketMap))
  }
  
  socket.on("disconnect", () => {
    console.log("User disconnected:", userId)
    if (userId) {
      delete userSocketMap[userId]
      io.emit("getOnlineUsers", Object.keys(userSocketMap))
    }
  })
})

// Middleware
app.use(express.json({ limit: "4mb" }))
app.use(express.urlencoded({ extended: true }))
app.use(cors({
  origin: process.env.CLIENT_URL || "*",
  credentials: true
}))

// Health check route
app.get("/", (req, res) => {
  res.json({ success: true, message: "Server is running" })
})

// API Routes
app.use("/api/status", (req, res) => res.json({ success: true, message: "Server is live" }))
app.use("/api/auth", userRouter)
app.use("/api/messages", messageRouter)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err)
  res.status(500).json({ 
    success: false, 
    message: err.message || "Something went wrong!" 
  })
})

const PORT = process.env.PORT || 5000

// Start server
const startServer = async () => {
  try {
    await connectDB()
    server.listen(PORT, () => {
      console.log(`✅ Server is running on port ${PORT}`)
    })
  } catch (error) {
    console.error("❌ Failed to start server:", error)
    process.exit(1)
  }
}

startServer()