import React, { useState } from 'react';
import { ActivityType } from './types';
import Header from './components/Header';
import MainMenu from './components/MainMenu';
import ListeningActivity from './components/ListeningActivity';
import SpeakingActivity from './components/SpeakingActivity';
import WritingActivity from './components/WritingActivity';
import VocabularyActivity from './components/VocabularyActivity';
import GrammarActivity from './components/GrammarActivity';
import ReadingActivity from './components/ReadingActivity';
import TestActivity from './components/TestActivity';
import ProgressView from './components/ProgressView';

const App: React.FC = () => {
  const [activity, setActivity] = useState<ActivityType>(ActivityType.MainMenu);
  const [score, setScore] = useState(0);

  const addScore = (points: number) => {
    setScore(prevScore => prevScore + points);
  };
  
  const handleSelectActivity = (selectedActivity: ActivityType) => {
    setActivity(selectedActivity);
  };
  
  const handleCompleteActivity = () => {
    setActivity(ActivityType.MainMenu);
  };

  const renderActivity = () => {
    switch (activity) {
      case ActivityType.Listening:
        return <ListeningActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Speaking:
        return <SpeakingActivity onComplete={handleCompleteActivity} />;
      case ActivityType.Writing:
        return <WritingActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Vocabulary:
        return <VocabularyActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Grammar:
        return <GrammarActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Reading:
        return <ReadingActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Test:
        return <TestActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Progress:
        return <ProgressView onComplete={handleCompleteActivity} />;
      case ActivityType.MainMenu:
      default:
        return <MainMenu onSelectActivity={handleSelectActivity} />;
    }
  };

  return (
    <div className="min-h-screen font-sans">
      <div className="container mx-auto p-4 flex flex-col items-center">
        <div className="w-full max-w-4xl">
          <Header score={score} />
          <main className="mt-8">
            {renderActivity()}
          </main>
        </div>
      </div>
    </div>
  );
};

export default App;