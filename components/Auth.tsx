import React, { useState, useEffect } from 'react';
import { Logo, EyeIcon, EyeOffIcon } from './Icons';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
}

const USERS_KEY = 'english_practice_users';

const motivationalQuotes = [
  "Every small step in learning takes you closer to big success!",
  "Practice today, shine tomorrow!",
  "Your journey to fluency starts here – keep going, you can do it!",
  "Don’t stop until you’re proud of yourself.",
  "Learning never stops, and neither should you!",
];

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [quote, setQuote] = useState('');

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    setQuote(motivationalQuotes[randomIndex]);
  }, []);

  const getUsers = (): User[] => {
    const usersRaw = localStorage.getItem(USERS_KEY);
    return usersRaw ? JSON.parse(usersRaw) : [];
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    
    const users = getUsers();
    if (users.some(u => u.email === email)) {
      setError("An account with this email already exists.");
      return;
    }

    const newUser: User = {
      id: new Date().toISOString() + Math.random(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password, // In a real app, this would be hashed on a server
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    onLogin(newUser);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users = getUsers();
    const foundUser = users.find(u => u.email === email.trim().toLowerCase());

    if (foundUser && foundUser.password === password) {
      onLogin(foundUser);
    } else {
      setError("Invalid credentials. Please try again.");
    }
  };

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setIsPasswordVisible(false);
  };
  
  const togglePasswordVisibility = () => {
      setIsPasswordVisible(!isPasswordVisible);
  }

  return (
    <div className="min-h-screen flex items-center justify-center font-sans p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-xl">
        <div className="flex justify-center">
          <Logo className="w-20 h-20" />
        </div>
        <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800">Welcome to your</h1>
            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">
            English Practice Assistant
            </h2>
            <p className="mt-3 text-sm text-gray-500 italic">"{quote}"</p>
        </div>

        {isLoginView ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <h3 className="text-xl font-semibold text-center text-gray-700">Log In</h3>
            <div>
                <label htmlFor="login-email" className="sr-only">Email Address</label>
                <input id="login-email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" required autoComplete="email" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
            <div className="relative">
                <label htmlFor="login-password" className="sr-only">Password</label>
                <input id="login-password" name="password" type={isPasswordVisible ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required autoComplete="current-password" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                <button type="button" onClick={togglePasswordVisibility} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500" aria-label={isPasswordVisible ? "Hide password" : "Show password"}>
                    {isPasswordVisible ? <EyeOffIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                </button>
            </div>
            <a href="#" onClick={(e) => { e.preventDefault(); alert("Password reset requires a server. This is a demo feature."); }} className="text-sm text-blue-600 hover:underline block">Forgot Password?</a>
            <button type="submit" className="w-full py-3 font-bold text-white bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg hover:opacity-90 transition-transform transform hover:scale-105">
              Log In
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            <h3 className="text-xl font-semibold text-center text-gray-700">Sign Up</h3>
            <div>
                <label htmlFor="signup-name" className="sr-only">Full Name</label>
                <input id="signup-name" name="name" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" required autoComplete="name" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            </div>
            <div>
                <label htmlFor="signup-email" className="sr-only">Email Address</label>
                <input id="signup-email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" required autoComplete="email" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"/>
            </div>
            <div className="relative">
                <label htmlFor="signup-password" className="sr-only">Password</label>
                <input id="signup-password" name="password" type={isPasswordVisible ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required autoComplete="new-password" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"/>
                 <button type="button" onClick={togglePasswordVisibility} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500" aria-label={isPasswordVisible ? "Hide password" : "Show password"}>
                    {isPasswordVisible ? <EyeOffIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                </button>
            </div>
            <div className="relative">
                <label htmlFor="signup-confirm-password" className="sr-only">Confirm Password</label>
                <input id="signup-confirm-password" name="confirm-password" type={isPasswordVisible ? "text" : "password"} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm Password" required autoComplete="new-password" className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"/>
                 <button type="button" onClick={togglePasswordVisibility} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500" aria-label={isPasswordVisible ? "Hide password" : "Show password"}>
                    {isPasswordVisible ? <EyeOffIcon className="w-5 h-5"/> : <EyeIcon className="w-5 h-5"/>}
                </button>
            </div>
            <button type="submit" className="w-full py-3 font-bold text-white bg-gradient-to-r from-pink-500 to-orange-500 rounded-lg hover:opacity-90 transition-transform transform hover:scale-105">
              Create Account 🎉
            </button>
          </form>
        )}
        
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        <p className="text-center text-sm">
          {isLoginView ? "Don't have an account?" : "Already have an account?"}
          <button onClick={toggleView} className="font-semibold text-blue-600 hover:underline ml-1">
            {isLoginView ? 'Sign Up' : 'Log In'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;