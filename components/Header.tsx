import React from 'react';
import { User } from '../types';
import { Logo } from './Icons';

interface HeaderProps {
  score: number;
  user: User;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ score, user, onLogout }) => {
  return (
    <header className="w-full bg-white shadow-md p-4 flex justify-between items-center rounded-2xl">
      <div className="flex items-center gap-3">
        <Logo className="w-12 h-12" />
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 hidden sm:block">
          English Practice Assistant
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
            <span className="text-gray-700 hidden md:block">Welcome, <span className="font-bold">{user.name}</span>!</span>
            <button onClick={onLogout} className="text-sm text-red-500 hover:underline hidden md:block">Log Out</button>
        </div>
        <div className="bg-green-500 text-white font-bold py-2 px-4 rounded-full shadow-lg text-lg">
          Score: {score} 🎯
        </div>
         <button onClick={onLogout} className="md:hidden text-sm text-red-500 hover:underline font-semibold">Exit</button>
      </div>
    </header>
  );
};

export default Header;