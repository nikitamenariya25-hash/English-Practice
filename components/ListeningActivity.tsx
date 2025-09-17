
import React, { useState, useEffect, useCallback } from 'react';
import { generateListeningQuiz } from '../services/geminiService';
import { ListeningQuiz } from '../types';
import Loader from './Loader';
import { PlayIcon } from './Icons';

interface ListeningActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
}

const ListeningActivity: React.FC<ListeningActivityProps> = ({ onComplete, addScore }) => {
  const [quiz, setQuiz] = useState<ListeningQuiz | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const fetchQuiz = useCallback(async () => {
    setIsLoading(true);
    setQuiz(null);
    setSelectedAnswer(null);
    setFeedback(null);
    setIsCorrect(null);
    try {
      const newQuiz = await generateListeningQuiz();
      setQuiz(newQuiz);
    } catch (error) {
      console.error("Error fetching listening quiz:", error);
      setFeedback("Sorry, I couldn't create a quiz. Please try again. 😢");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlaySentence = () => {
    if (quiz?.sentence) {
      const utterance = new SpeechSynthesisUtterance(quiz.sentence);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAnswerSelect = (option: string) => {
    if (selectedAnswer) return;

    setSelectedAnswer(option);
    if (option === quiz?.correctAnswer) {
      setFeedback("+1 point 🎯 Great job 🎉");
      setIsCorrect(true);
      addScore(1);
    } else {
      setFeedback(`💡 The correct answer is "${quiz?.correctAnswer}". ${quiz?.explanation}`);
      setIsCorrect(false);
    }
  };

  if (isLoading) {
    return <Loader text="Preparing a listening exercise..." />;
  }

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Listening Practice 🎧</h2>
      
      {quiz && (
        <>
          <div className="mb-6 text-center">
            <p className="text-gray-600 mb-4">Click the button to hear the sentence.</p>
            <button onClick={handlePlaySentence} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-full inline-flex items-center gap-2 transition-transform transform hover:scale-105">
              <PlayIcon className="w-6 h-6" />
              Play Sentence
            </button>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-700">{quiz.question}</h3>
            <div className="space-y-3">
              {quiz.options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                const isCorrectOption = option === quiz.correctAnswer;
                
                let buttonClass = "bg-gray-200 hover:bg-gray-300";
                if (isSelected) {
                    buttonClass = isCorrect ? "bg-green-500" : "bg-red-500";
                } else if (selectedAnswer && isCorrectOption) {
                    buttonClass = "bg-green-500";
                }

                return (
                    <button
                        key={index}
                        onClick={() => handleAnswerSelect(option)}
                        disabled={!!selectedAnswer}
                        className={`w-full text-left p-4 rounded-lg font-semibold transition-all ${buttonClass} ${!selectedAnswer ? "text-gray-800" : "text-white"}`}
                    >
                        {option}
                    </button>
                );
              })}
            </div>
          </div>
        </>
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
        {selectedAnswer && (
          <button onClick={fetchQuiz} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition animate-pulse">
            Next Question →
          </button>
        )}
      </div>
    </div>
  );
};

export default ListeningActivity;
