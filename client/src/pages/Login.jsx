import React, { useContext, useState } from 'react';
import assets from '../assets/assets';
import { AuthContext } from '../../context/Authcontext';

function Login() {
  const { login, isLoading } = useContext(AuthContext);
  const [currState, setCurrState] = useState("Sign Up");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [isDataSubmitted, setIsDataSubmitted] = useState(false);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    
    // For signup, if basic info not submitted yet
    if (currState === "Sign Up" && !isDataSubmitted) {
      setIsDataSubmitted(true);
      return;
    }
    
    // Prepare credentials
    const credentials = {
      email,
      password
    };
    
    // Add additional fields for signup
    if (currState === "Sign Up") {
      credentials.fullName = fullName;
      credentials.bio = bio;
    }
    
    // Call login function
    await login(
      currState === "Sign Up" ? 'signup' : 'login', 
      credentials
    );
  };
  
  const switchToLogin = () => {
    setCurrState("Login");
    setIsDataSubmitted(false);
    // Reset form
    setFullName("");
    setEmail("");
    setPassword("");
    setBio("");
  };
  
  const switchToSignup = () => {
    setCurrState("Sign Up");
    setIsDataSubmitted(false);
    // Reset form
    setFullName("");
    setEmail("");
    setPassword("");
    setBio("");
  };
  
  return (
    <div className='min-h-screen bg-cover bg-center flex items-center justify-center gap-8 sm:justify-evenly max-sm:flex-col backdrop-blur-2xl'>
      <img src={assets.logo_big} alt="" className='w-[min(30vw,250px)]' />
      
      <form onSubmit={onSubmitHandler} className='border-2 bg-white/8 text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg min-w-[300px]'>
        <h2 className='font-medium text-2xl flex justify-between items-center'>
          {currState}
          {isDataSubmitted && (
            <img 
              onClick={() => setIsDataSubmitted(false)} 
              src={assets.arrow_icon} 
              alt="" 
              className='w-5 cursor-pointer'
            />
          )}
        </h2>
        
        {currState === "Sign Up" && !isDataSubmitted && (
          <input 
            onChange={(e) => setFullName(e.target.value)} 
            value={fullName} 
            type="text" 
            className='p-2 border border-gray-500 rounded-md focus:outline-none bg-transparent' 
            placeholder="full name" 
            required 
            minLength={2}
          />
        )}
        
        {!isDataSubmitted && (
          <>
            <input 
              onChange={(e) => setEmail(e.target.value)} 
              value={email} 
              type="email" 
              placeholder='email address' 
              required 
              className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-transparent' 
            />
            <input 
              onChange={(e) => setPassword(e.target.value)} 
              value={password} 
              type="password" 
              placeholder='password' 
              required
              minLength={6}
              className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-transparent' 
            />
          </>
        )}
        
        {currState === "Sign Up" && isDataSubmitted && (
          <textarea 
            onChange={(e) => setBio(e.target.value)} 
            value={bio}
            rows={4} 
            className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-transparent' 
            placeholder='provide a short bio (optional)' 
          />
        )}

        <button 
          type="submit" 
          disabled={isLoading}
          className='py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
        >
          {isLoading 
            ? "Processing..." 
            : currState === "Sign Up" 
              ? "Create Account" 
              : "Login Now"
          }
        </button>
        
        <div className='flex items-center gap-2'>
          <input type="checkbox" required id="terms" />
          <label htmlFor="terms" className='text-sm'>
            Agree to the terms and privacy policy
          </label>
        </div>
        
        <div className='flex flex-col gap-2'>
          {currState === "Sign Up" ? (
            <p className='text-sm text-gray-400'>
              Already have an account?
              <span 
                onClick={switchToLogin} 
                className='font-medium text-violet-500 cursor-pointer ml-1'
              >
                Login Here
              </span>
            </p>
          ) : (
            <p className='text-sm text-gray-400'>
              Create an Account
              <span 
                onClick={switchToSignup} 
                className='font-medium text-violet-500 cursor-pointer ml-1'
              >
                Click Here
              </span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

export default Login;