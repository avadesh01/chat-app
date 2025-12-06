import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true
  },
  fullName: { 
    type: String, 
    required: [true, "Full name is required"],
    trim: true
  },
  password: { 
    type: String, 
    required: [true, "Password is required"],
    minlength: 6
  },
  profilePic: { 
    type: String, 
    default: "" 
  },
  bio: { 
    type: String, 
    default: "",
    maxlength: 500
  }
}, { 
  timestamps: true 
})

const User = mongoose.model("User", userSchema)

export default User