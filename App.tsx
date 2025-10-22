import React, { useState, useEffect } from 'react';
import { ActivityType, User } from './types';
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
import Auth from './components/Auth';
import Chatbot from './components/Chatbot';

const USERS_KEY = 'english_practice_users';
const CURRENT_USER_EMAIL_KEY = 'english_practice_current_user_email';

const App: React.FC = () => {
  const [activity, setActivity] = useState<ActivityType>(ActivityType.MainMenu);
  const [score, setScore] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    try {
      const currentUserEmail = localStorage.getItem(CURRENT_USER_EMAIL_KEY);
      if (currentUserEmail) {
        const usersRaw = localStorage.getItem(USERS_KEY);
        const users: User[] = usersRaw ? JSON.parse(usersRaw) : [];
        const foundUser = users.find(u => u.email === currentUserEmail);
        if(foundUser) {
          setUser(foundUser);
        }
      }
    } catch (error) {
      console.error("Failed to load user from localStorage", error);
      localStorage.removeItem(CURRENT_USER_EMAIL_KEY);
    } finally {
      setIsLoadingUser(false);
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    localStorage.setItem(CURRENT_USER_EMAIL_KEY, loggedInUser.email);
    setUser(loggedInUser);
  };
  
  const handleLogout = () => {
    localStorage.removeItem(CURRENT_USER_EMAIL_KEY);
    setUser(null);
    setActivity(ActivityType.MainMenu); // Reset to main menu for next login
    setScore(0); // Reset score on logout
  };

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
    if (!user) return null; // Should not happen if logic is correct
    switch (activity) {
      case ActivityType.Listening:
        return <ListeningActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Speaking:
        return <SpeakingActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Writing:
        return <WritingActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Vocabulary:
        return <VocabularyActivity onComplete={handleCompleteActivity} addScore={addScore} user={user} />;
      case ActivityType.Grammar:
        return <GrammarActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.Reading:
        return <ReadingActivity onComplete={handleCompleteActivity} addScore={addScore} />;
      case ActivityType.DailyTest:
        return <TestActivity onComplete={handleCompleteActivity} addScore={addScore} user={user} testType="daily" />;
      case ActivityType.WeeklyTest:
        return <TestActivity onComplete={handleCompleteActivity} addScore={addScore} user={user} testType="weekly" />;
      case ActivityType.MonthlyTest:
        return <TestActivity onComplete={handleCompleteActivity} addScore={addScore} user={user} testType="monthly" />;
      case ActivityType.Progress:
        return <ProgressView onComplete={handleCompleteActivity} user={user} />;
      case ActivityType.MainMenu:
      default:
        return <MainMenu onSelectActivity={handleSelectActivity} />;
    }
  };

  if (isLoadingUser) {
    return <div className="min-h-screen" />; // Render empty screen while loading
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen font-sans">
      <div className="container mx-auto p-4 flex flex-col items-center">
        <div className="w-full max-w-4xl">
          <Header score={score} user={user} onLogout={handleLogout} />
          <main className="mt-8">
            {renderActivity()}
          </main>
        </div>
      </div>
      <Chatbot activity={activity} />
    </div>
  );
};

export default App;