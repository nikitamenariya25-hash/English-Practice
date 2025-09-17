
import React, { useState, useEffect, useCallback } from 'react';
import { generateReadingPassage } from '../services/geminiService';
import { ReadingPassage } from '../types';
import Loader from './Loader';

interface ReadingActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
}

const ReadingActivity: React.FC<ReadingActivityProps> = ({ onComplete, addScore }) => {
  const [passageData, setPassageData] = useState<ReadingPassage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);

  const fetchPassage = useCallback(async () => {
    setIsLoading(true);
    setPassageData(null);
    setUserAnswers([]);
    setShowResults(false);
    try {
      const data = await generateReadingPassage();
      setPassageData(data);
      setUserAnswers(new Array(data.questions.length).fill(''));
    } catch (error) {
      console.error("Error fetching reading passage:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPassage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[questionIndex] = answer;
    setUserAnswers(newAnswers);
  };
  
  const handleSubmit = () => {
    let score = 0;
    passageData?.questions.forEach((q, i) => {
        if(q.correctAnswer === userAnswers[i]) {
            score++;
        }
    });
    addScore(score);
    setShowResults(true);
  };

  if (isLoading) {
    return <Loader text="Finding a story for you to read..." />;
  }

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-3xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Reading Practice 📖</h2>
      
      {passageData && (
        <>
          <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200 mb-6">
            <h3 className="font-bold text-indigo-800 text-lg mb-2">Read the passage carefully:</h3>
            <p className="text-gray-700 leading-relaxed">{passageData.passage}</p>
          </div>
          
          <div className="space-y-6">
            {passageData.questions.map((q, qIndex) => (
              <div key={qIndex} className="p-4 bg-gray-50 rounded-lg border">
                <p className="font-semibold mb-3">{qIndex + 1}. {q.question}</p>
                <div className="space-y-2">
                  {q.options.map((option, oIndex) => {
                    const isSelected = userAnswers[qIndex] === option;
                    let resultClass = '';
                    if(showResults) {
                        if (option === q.correctAnswer) {
                            resultClass = 'bg-green-200 border-green-400';
                        } else if (isSelected && option !== q.correctAnswer) {
                            resultClass = 'bg-red-200 border-red-400';
                        }
                    }
                    return (
                        <button
                            key={oIndex}
                            onClick={() => !showResults && handleAnswerChange(qIndex, option)}
                            className={`w-full text-left p-3 rounded-lg border-2 transition ${isSelected ? 'bg-indigo-200 border-indigo-400' : 'bg-white hover:bg-gray-100 border-gray-300'} ${resultClass} disabled:cursor-default`}
                            disabled={showResults}
                        >
                            {option}
                        </button>
                    )
                  })}
                </div>
                {showResults && userAnswers[qIndex] !== q.correctAnswer && (
                    <div className="mt-3 p-2 bg-red-100 text-red-800 rounded-lg text-sm">
                        <strong>💡 Explanation:</strong> {q.explanation}
                    </div>
                )}
                 {showResults && userAnswers[qIndex] === q.correctAnswer && (
                    <div className="mt-3 p-2 bg-green-100 text-green-800 rounded-lg text-sm">
                        <strong>🎯 Awesome!</strong> You got it right!
                    </div>
                )}
              </div>
            ))}
          </div>

          {!showResults && (
            <div className="text-center my-6">
                <button onClick={handleSubmit} disabled={userAnswers.some(a => a === '')} className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-8 rounded-lg transition disabled:bg-gray-400">
                Check Answers
                </button>
            </div>
          )}
        </>
      )}

      {showResults && (
         <div className="mt-6 p-4 bg-yellow-100 text-yellow-800 rounded-lg text-center">
            <p className="font-bold">Reading Tip: Guess new word meanings from the context around them. 💡</p>
         </div>
      )}

      <div className="mt-8 flex justify-between items-center">
        <button onClick={onComplete} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
          Back to Menu
        </button>
        {showResults && (
          <button onClick={fetchPassage} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition">
            New Passage
          </button>
        )}
      </div>
    </div>
  );
};

export default ReadingActivity;
