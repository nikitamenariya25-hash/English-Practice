
import React from 'react';

interface HeaderProps {
  score: number;
}

const Header: React.FC<HeaderProps> = ({ score }) => {
  return (
    <header className="w-full bg-white shadow-md p-4 flex justify-between items-center rounded-lg">
      <h1 className="text-xl md:text-2xl font-bold text-gray-800">
        English Practice Assistant <span role="img" aria-label="books">📚</span>
      </h1>
      <div className="bg-green-500 text-white font-bold py-2 px-4 rounded-full shadow-lg">
        Score: {score} 🎯
      </div>
    </header>
  );
};

export default Header;
