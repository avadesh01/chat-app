import Message from "../models/Message.js"
import User from "../models/User.js"
import cloudinary from "../lib/cloudinary.js"
import { io, userSocketMap } from "../server.js"

export const getUserForSidebar = async (req, res) => {
  try {
    const userId = req.user._id
    const filteredUsers = await User.find({ _id: { $ne: userId } }).select("-password")
    
    const unseenMessages = {}
    const promises = filteredUsers.map(async (user) => {
      const messages = await Message.find({ 
        senderId: user._id, 
        receiverId: userId, 
        seen: false 
      })
      if (messages.length > 0) {
        unseenMessages[user._id] = messages.length
      }
    })
    
    await Promise.all(promises)
    
    res.status(200).json({ 
      success: true, 
      users: filteredUsers, 
      unseenMessages 
    })
  } catch (error) {
    console.error("Error in getUserForSidebar:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}

export const getMessages = async (req, res) => {
  try {
    const { id: selectedUserId } = req.params
    const myId = req.user._id
    
    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: selectedUserId },
        { senderId: selectedUserId, receiverId: myId }
      ]
    }).sort({ createdAt: 1 })
    
    // Mark messages as seen
    await Message.updateMany(
      { senderId: selectedUserId, receiverId: myId, seen: false }, 
      { seen: true }
    )
    
    res.status(200).json({ 
      success: true, 
      messages 
    })
  } catch (error) {
    console.error("Error in getMessages:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}

export const markMessageAsSeen = async (req, res) => {
  try {
    const { id } = req.params
    
    const message = await Message.findByIdAndUpdate(
      id, 
      { seen: true },
      { new: true }
    )
    
    if (!message) {
      return res.status(404).json({ 
        success: false, 
        message: "Message not found" 
      })
    }
    
    res.status(200).json({ 
      success: true,
      message: "Message marked as seen" 
    })
  } catch (error) {
    console.error("Error in markMessageAsSeen:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body
    const receiverId = req.params.id
    const senderId = req.user._id
    
    if (!text && !image) {
      return res.status(400).json({ 
        success: false, 
        message: "Message must contain text or image" 
      })
    }
    
    let imageUrl = null
    
    if (image) {
      try {
        const uploadResponse = await cloudinary.uploader.upload(image)
        imageUrl = uploadResponse.secure_url
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError)
        return res.status(500).json({ 
          success: false, 
          message: "Failed to upload image" 
        })
      }
    }
    
    const newMessage = await Message.create({
      senderId,
      receiverId,
      text,
      image: imageUrl,
    })
    
    // Send message via socket.io to receiver if online
    const receiverSocketId = userSocketMap[receiverId]
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage)
    }
    
    res.status(201).json({ 
      success: true, 
      newMessage 
    })
  } catch (error) {
    console.error("Error in sendMessage:", error.message)
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
}