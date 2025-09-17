
import React, { useState, useEffect } from 'react';
import { GRAMMAR_TOPICS } from '../constants';
import { generateGrammarLesson } from '../services/geminiService';
import { GrammarLesson } from '../types';
import Loader from './Loader';

interface GrammarActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
}

const GrammarActivity: React.FC<GrammarActivityProps> = ({ onComplete, addScore }) => {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [lesson, setLesson] = useState<GrammarLesson | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    if (selectedTopic) {
      const fetchLesson = async () => {
        setIsLoading(true);
        setLesson(null);
        setFeedback(null);
        setIsCorrect(null);
        setUserAnswer('');
        try {
          const newLesson = await generateGrammarLesson(selectedTopic);
          setLesson(newLesson);
        } catch (error) {
          console.error(`Error fetching lesson for ${selectedTopic}:`, error);
          setFeedback("Sorry, I couldn't create a lesson. Please try another topic. 😢");
        } finally {
          setIsLoading(false);
        }
      };
      fetchLesson();
    }
  }, [selectedTopic]);

  const handleCheckAnswer = () => {
    if (!userAnswer.trim() || !lesson) return;

    if (userAnswer.trim().toLowerCase() === lesson.correctAnswer.toLowerCase()) {
      setFeedback("🎉 +1 point! That's correct! Awesome job!");
      setIsCorrect(true);
      addScore(1);
    } else {
      setFeedback(`💡 Not quite. The correct answer is "${lesson.correctAnswer}". ${lesson.explanationOnWrong}`);
      setIsCorrect(false);
    }
  };

  const renderQuestion = () => {
    if (!lesson) return null;
    if (lesson.questionType === 'multiple-choice' && lesson.options) {
      return (
        <div className="flex flex-wrap gap-3 mt-2">
          {lesson.options.map(option => (
            <button key={option} onClick={() => setUserAnswer(option)}
            className={`px-4 py-2 rounded-lg font-semibold transition ${userAnswer === option ? 'bg-yellow-400' : 'bg-gray-200 hover:bg-gray-300'}`}>
              {option}
            </button>
          ))}
        </div>
      );
    }
    return (
      <input 
        type="text" 
        value={userAnswer}
        onChange={(e) => setUserAnswer(e.target.value)}
        className="w-full p-2 mt-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
        placeholder="Type your answer here..."
      />
    );
  };
  
  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Grammar Practice 📝</h2>
      {!selectedTopic ? (
        <div>
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Select a topic to begin:</h3>
          <div className="flex flex-wrap gap-3">
            {GRAMMAR_TOPICS.map(topic => (
              <button key={topic} onClick={() => setSelectedTopic(topic)} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg transition">
                {topic}
              </button>
            ))}
          </div>
          <button onClick={onComplete} className="mt-8 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
            Back to Menu
          </button>
        </div>
      ) : (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-yellow-700">{selectedTopic}</h3>
            <button onClick={() => setSelectedTopic(null)} className="text-sm text-blue-600 hover:underline">Change Topic</button>
          </div>
          
          {isLoading && <Loader text={`Preparing lesson on ${selectedTopic}...`} />}

          {lesson && (
            <div className="space-y-6">
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-bold mb-2">Explanation:</h4>
                <p>{lesson.explanation}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h4 className="font-bold mb-2">Question:</h4>
                <p className="mb-2">{lesson.question}</p>
                {renderQuestion()}
              </div>

              <div className="text-center">
                <button onClick={handleCheckAnswer} disabled={!userAnswer || !!feedback} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition disabled:bg-gray-400">
                  Check Answer
                </button>
              </div>
            </div>
          )}

          {feedback && (
            <div className={`mt-6 p-4 rounded-lg ${isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              <p className="font-semibold">{feedback}</p>
            </div>
          )}

          <div className="mt-8 flex justify-between items-center">
            <button onClick={onComplete} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
              Back to Menu
            </button>
            {isCorrect && (
                 <button onClick={() => setSelectedTopic(selectedTopic)} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition animate-pulse">
                    Next Question →
                 </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GrammarActivity;
