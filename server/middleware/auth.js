import User from "../models/User.js"
import jwt from "jsonwebtoken"

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.headers.token || req.headers.authorization?.replace("Bearer ", "")
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "No token provided - Unauthorized" 
      })
    }
    
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (error) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid token - Unauthorized" 
      })
    }
    
    const user = await User.findById(decoded.userId).select("-password")
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      })
    }
    
    req.user = user
    next()
  } catch (error) {
    console.error("Error in protectRoute middleware:", error.message)
    res.status(500).json({ 
      success: false, 
      message: "Server error in authentication" 
    })
  }
}