import React from 'react';
import { ActivityType } from '../types';

interface MainMenuProps {
  onSelectActivity: (activity: ActivityType) => void;
}

const menuItems = [
  { type: ActivityType.Listening, label: 'Listening', emoji: '🎧', color: 'bg-blue-500 hover:bg-blue-600' },
  { type: ActivityType.Speaking, label: 'Speaking', emoji: '🎤', color: 'bg-red-500 hover:bg-red-600' },
  { type: ActivityType.Writing, label: 'Writing', emoji: '✏️', color: 'bg-green-500 hover:bg-green-600' },
  { type: ActivityType.Vocabulary, label: 'Vocabulary', emoji: '📖', color: 'bg-purple-500 hover:bg-purple-600' },
  { type: ActivityType.Grammar, label: 'Grammar', emoji: '📄', color: 'bg-yellow-500 hover:bg-yellow-600' },
  { type: ActivityType.Reading, label: 'Reading', emoji: '📚', color: 'bg-indigo-500 hover:bg-indigo-600' },
  { type: ActivityType.DailyTest, label: 'Daily Test', emoji: '📝', color: 'bg-pink-500 hover:bg-pink-600' },
  { type: ActivityType.WeeklyTest, label: 'Weekly Test', emoji: '🗓️', color: 'bg-rose-500 hover:bg-rose-600' },
  { type: ActivityType.MonthlyTest, label: 'Monthly Test', emoji: '📅', color: 'bg-fuchsia-500 hover:bg-fuchsia-600' },
  { type: ActivityType.Progress, label: 'View Progress', emoji: '📊', color: 'bg-teal-500 hover:bg-teal-600' },
];

const MainMenu: React.FC<MainMenuProps> = ({ onSelectActivity }) => {
  return (
    <div className="text-center p-4">
      <h2 className="text-3xl font-bold text-gray-700 mb-2">🌟 Welcome back! 🌟</h2>
      <p className="text-gray-600 mb-8 text-lg">
        Boost your English with fun, practice, and progress 🚀
      </p>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {menuItems.map((item) => (
          <button
            key={item.type}
            onClick={() => onSelectActivity(item.type)}
            className={`${item.color} text-white font-bold rounded-2xl shadow-lg p-4 flex flex-col items-center justify-center gap-2 transition-transform transform hover:scale-105 aspect-square`}
          >
            <span className="text-5xl">{item.emoji}</span>
            <span className="text-center text-md sm:text-lg">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MainMenu;