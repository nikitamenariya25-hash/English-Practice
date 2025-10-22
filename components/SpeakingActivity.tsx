import React, { useState, useEffect, useCallback } from 'react';
import { generateSpeakingQuestions, evaluateSpeakingAnswer } from '../services/geminiService';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import Loader from './Loader';
import { MicIcon } from './Icons';

interface SpeakingActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
}

const SpeakingActivity: React.FC<SpeakingActivityProps> = ({ onComplete, addScore }) => {
  const [questions, setQuestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<string>('');
  const { isListening, transcript, error, startListening, stopListening, hasRecognitionSupport } = useSpeechRecognition();

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    setFeedback('');
    try {
      const newQuestions = await generateSpeakingQuestions();
      setQuestions(newQuestions);
    } catch (err) {
      console.error("Error fetching speaking questions:", err);
      setFeedback("Sorry, I couldn't generate questions. Please try again. 😢");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const handleSubmit = async () => {
    if (!transcript) {
        setFeedback("Please record an answer first! 🎤");
        return;
    }
    setIsEvaluating(true);
    setFeedback('');
    try {
        const result = await evaluateSpeakingAnswer(questions, transcript);
        setFeedback(result);
        addScore(1); // Give a point for effort
    } catch (err) {
        console.error("Error evaluating answer:", err);
        setFeedback("Sorry, an error occurred during evaluation. Please try again. 😢");
    } finally {
        setIsEvaluating(false);
    }
  };

  if (!hasRecognitionSupport) {
      return (
          <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto text-center">
              <h2 className="text-2xl font-bold text-red-600 mb-4">Browser Not Supported</h2>
              <p className="text-gray-700">Sorry, speech recognition is not supported by your browser. Please try Chrome or Edge.</p>
              <button onClick={onComplete} className="mt-6 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
                  Back to Menu
              </button>
          </div>
      );
  }

  if (isLoading) {
    return <Loader text="Getting questions ready..." />;
  }

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Speaking Practice 🎙️</h2>
      <div className="bg-blue-50 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-blue-800">Answer these questions:</h3>
        <ol className="list-decimal list-inside mt-2 text-blue-700 space-y-1">
          {questions.map((q, i) => <li key={i}>{q.replace(/^\d+\.\s*/, '')}</li>)}
        </ol>
      </div>

      <div className="text-center mb-6">
        <button 
          onClick={isListening ? stopListening : startListening}
          className={`px-6 py-3 font-bold text-white rounded-full transition-all inline-flex items-center gap-3 ${
            isListening ? 'bg-red-500 animate-pulse' : 'bg-green-500 hover:bg-green-600'
          }`}
        >
          <MicIcon className="w-6 h-6"/>
          {isListening ? 'Stop Listening' : 'Start Speaking'}
        </button>
        {error && <p className="text-red-500 mt-2">{error}</p>}
      </div>
      
      <div className="mb-6">
        <label htmlFor="transcript-output" className="font-semibold text-gray-700">Your Answer:</label>
        <div id="transcript-output" className="w-full min-h-[100px] p-3 mt-2 bg-gray-100 rounded-lg border border-gray-300">
            {transcript || <span className="text-gray-400">Your recorded answer will appear here...</span>}
        </div>
      </div>
      
      <div className="flex justify-center mb-6">
        <button onClick={handleSubmit} disabled={isEvaluating || isListening || !transcript} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-8 rounded-lg transition disabled:bg-gray-400 disabled:cursor-not-allowed">
            {isEvaluating ? 'Evaluating...' : 'Get Feedback'}
        </button>
      </div>

      {isEvaluating && <Loader text="AI is checking your answer..." />}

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
        <button onClick={fetchQuestions} className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg transition">
          New Questions
        </button>
      </div>
    </div>
  );
};

export default SpeakingActivity;