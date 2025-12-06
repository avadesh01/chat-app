import bcrypt from "bcryptjs"
import { generateToken } from "../lib/Utils.js"
import User from "../models/User.js"
import cloudinary from "../lib/cloudinary.js"

export const signup = async (req, res) => {
  const { fullName, email, password, bio } = req.body
  
  try {
    // Validation
    if (!fullName || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "All fields are required" 
      })
    }
    
    if (password.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: "Password must be at least 6 characters" 
      })
    }
    
    // Check if user exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: "Email already registered" 
      })
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)
    
    // Create user
    const newUser = await User.create({
      fullName, 
      email, 
      password: hashedPassword, 
      bio: bio || ""
    })
    
    // Generate token
    const token = generateToken(newUser._id)
    
    // Remove password from response
    const userData = {
      _id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      bio: newUser.bio,
      profilePic: newUser.profilePic,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt
    }
    
    res.status(201).json({ 
      success: true, 
      userData, 
      token, 
      message: "Account created successfully" 
    })
  } catch (error) {
    console.error("Error in signup:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body
    
    // Validation
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "All fields are required" 
      })
    }
    
    // Find user
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid credentials" 
      })
    }
    
    // Check password
    const isPasswordCorrect = await bcrypt.compare(password, user.password)
    if (!isPasswordCorrect) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid credentials" 
      })
    }
    
    // Generate token
    const token = generateToken(user._id)
    
    // Remove password from response
    const userData = {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      bio: user.bio,
      profilePic: user.profilePic,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
    
    res.status(200).json({ 
      success: true, 
      userData, 
      token, 
      message: "Login successful" 
    })
  } catch (error) {
    console.error("Error in login:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}

export const checkAuth = (req, res) => {
  try {
    const userData = {
      _id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      bio: req.user.bio,
      profilePic: req.user.profilePic,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt
    }
    
    res.status(200).json({ 
      success: true, 
      user: userData 
    })
  } catch (error) {
    console.error("Error in checkAuth:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const { profilePic, bio, fullName } = req.body
    const userId = req.user._id
    
    let updateData = {}
    
    if (fullName) updateData.fullName = fullName
    if (bio !== undefined) updateData.bio = bio
    
    // Handle profile picture upload
    if (profilePic) {
      try {
        const uploadResponse = await cloudinary.uploader.upload(profilePic, {
          folder: "chat-app-profiles"
        })
        updateData.profilePic = uploadResponse.secure_url
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError)
        return res.status(500).json({ 
          success: false, 
          message: "Failed to upload profile picture" 
        })
      }
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      userId, 
      updateData, 
      { new: true }
    ).select("-password")
    
    if (!updatedUser) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      })
    }
    
    res.status(200).json({ 
      success: true, 
      user: updatedUser,
      message: "Profile updated successfully" 
    })
  } catch (error) {
    console.error("Error in updateProfile:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}

export const logout = (req, res) => {
  try {
    res.status(200).json({ 
      success: true, 
      message: "Logged out successfully" 
    })
  } catch (error) {
    console.error("Error in logout:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}