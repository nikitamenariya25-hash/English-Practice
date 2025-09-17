import React from 'react';
import { ActivityType } from '../types';
import { ListeningIcon, SpeakingIcon, WritingIcon, VocabularyIcon, GrammarIcon, ReadingIcon, TestIcon, ProgressIcon } from './Icons';

interface MainMenuProps {
  onSelectActivity: (activity: ActivityType) => void;
}

const menuItems = [
  { type: ActivityType.Listening, label: 'Listening', emoji: '🎧', icon: <ListeningIcon />, color: 'bg-blue-500 hover:bg-blue-600' },
  { type: ActivityType.Speaking, label: 'Speaking', emoji: '🎙️', icon: <SpeakingIcon />, color: 'bg-red-500 hover:bg-red-600' },
  { type: ActivityType.Writing, label: 'Writing', emoji: '✍️', icon: <WritingIcon />, color: 'bg-green-500 hover:bg-green-600' },
  { type: ActivityType.Vocabulary, label: 'Vocabulary', emoji: '📖', icon: <VocabularyIcon />, color: 'bg-purple-500 hover:bg-purple-600' },
  { type: ActivityType.Grammar, label: 'Grammar', emoji: '📝', icon: <GrammarIcon />, color: 'bg-yellow-500 hover:bg-yellow-600' },
  { type: ActivityType.Reading, label: 'Reading', emoji: '📖', icon: <ReadingIcon />, color: 'bg-indigo-500 hover:bg-indigo-600' },
  { type: ActivityType.Test, label: '1-Day Trial Test', emoji: '📊', icon: <TestIcon />, color: 'bg-pink-500 hover:bg-pink-600' },
  { type: ActivityType.Progress, label: 'View Progress', emoji: '📈', icon: <ProgressIcon />, color: 'bg-teal-500 hover:bg-teal-600' },
];

const MainMenu: React.FC<MainMenuProps> = ({ onSelectActivity }) => {
  return (
    <div className="text-center p-4">
      <h2 className="text-3xl font-bold text-gray-700 mb-2">Welcome! 🎉</h2>
      <p className="text-gray-600 mb-8 text-lg">
        Hello! I am your English Practice Assistant 🤖📚<br/>
        Let's make learning English fun and interactive today! 🚀
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {menuItems.map((item) => (
          <button
            key={item.type}
            onClick={() => onSelectActivity(item.type)}
            className={`${item.color} text-white font-bold rounded-lg shadow-lg p-4 flex items-center justify-start transition-transform transform hover:scale-105`}
          >
            {item.icon}
            <span className="ml-4 text-left flex items-center">
                <span className="text-3xl mr-3">{item.emoji}</span>
                <span className="text-xl">{item.label}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MainMenu;