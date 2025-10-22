

import React, { useState, useEffect, useCallback } from 'react';
import { generateWritingExercise, evaluateWriting, evaluateTranslation } from '../services/geminiService';
import { WritingExercise } from '../types';
import Loader from './Loader';

interface WritingActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
}

const WritingActivity: React.FC<WritingActivityProps> = ({ onComplete, addScore }) => {
  const [exercise, setExercise] = useState<WritingExercise | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [userText, setUserText] = useState('');
  const [feedback, setFeedback] = useState<string>('');

  const fetchExercise = useCallback(async () => {
    setIsLoading(true);
    setIsEvaluating(false);
    setUserText('');
    setFeedback('');
    setExercise(null);
    try {
      const newExercise = await generateWritingExercise();
      setExercise(newExercise);
    } catch (error) {
      console.error("Error fetching writing exercise:", error);
      setFeedback("Sorry, I couldn't create an exercise. Please try again. 😢");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExercise();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async () => {
    if (!userText.trim() || !exercise) {
      setFeedback("Please write something first! ✍️");
      return;
    }
    setIsEvaluating(true);
    setFeedback('');
    try {
      let result = '';
      if (exercise.type === 'prompts') {
        result = await evaluateWriting(exercise.prompts, userText);
      } else {
        result = await evaluateTranslation(exercise.paragraph_hi, userText);
      }
      setFeedback(result);
      addScore(1); // Give a point for effort
    } catch (err) {
      console.error("Error evaluating writing:", err);
      setFeedback("Sorry, an error occurred during evaluation. Please try again. 😢");
    } finally {
      setIsEvaluating(false);
    }
  };

  const renderExercise = () => {
    if (!exercise) return null;

    if (exercise.type === 'prompts') {
      return (
        <div className="bg-green-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold text-green-800">Your prompts:</h3>
          <ul className="list-decimal list-inside mt-2 text-green-700 space-y-1">
            {exercise.prompts.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        </div>
      );
    } else {
      return (
        <div className="bg-green-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold text-green-800">Translate the following paragraph into English:</h3>
          <p className="mt-2 text-green-900 bg-green-100 p-3 rounded-md">{exercise.paragraph_hi}</p>
        </div>
      );
    }
  };


  if (isLoading) {
    return <Loader text="Preparing writing prompts..." />;
  }

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Writing Practice ✍️</h2>
      
      {renderExercise()}

      <div>
        <textarea
          value={userText}
          onChange={(e) => setUserText(e.target.value)}
          placeholder="Write your answer here..."
          className="w-full h-40 p-3 mt-2 bg-gray-100 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500 focus:outline-none"
          disabled={isEvaluating}
        />
      </div>

      <div className="text-center my-6">
        <button onClick={handleSubmit} disabled={isEvaluating} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-8 rounded-lg transition disabled:bg-gray-400">
          {isEvaluating ? 'Checking...' : 'Check My Writing'}
        </button>
      </div>

      {isEvaluating && <Loader text="AI is reading your work..." />}

      {feedback && (
        <div className="mt-6 p-4 rounded-lg bg-yellow-100 text-yellow-800 border border-yellow-200">
          <h4 className="font-bold mb-2">Feedback ✨</h4>
          <p className="whitespace-pre-wrap">{feedback}</p>
        </div>
      )}

      <div className="mt-8 flex justify-between items-center">
        <button onClick={onComplete} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
          Back to Menu
        </button>
        <button onClick={fetchExercise} className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg transition">
          New Exercise
        </button>
      </div>
    </div>
  );
};

export default WritingActivity;