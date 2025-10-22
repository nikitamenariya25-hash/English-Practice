

import React, { useState, useEffect } from 'react';
import { GRAMMAR_TOPICS, TENSES_STRUCTURE } from '../constants';
import { generateGrammarLesson } from '../services/geminiService';
import { GrammarLesson, GrammarExercise } from '../types';
import Loader from './Loader';

interface GrammarActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
}

const GrammarActivity: React.FC<GrammarActivityProps> = ({ onComplete, addScore }) => {
  const [view, setView] = useState<'topic' | 'tense_category' | 'lesson'>('topic');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [lesson, setLesson] = useState<GrammarLesson | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0); // 0 = explanation, 1+ = exercises
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState<Record<number, { isCorrect: boolean, text: string }>>({});

  useEffect(() => {
    if (selectedTopic && view === 'lesson') {
      const fetchLesson = async () => {
        setIsLoading(true);
        setLesson(null);
        setCurrentStep(0);
        setUserAnswers({});
        setFeedback({});
        try {
          const newLesson = await generateGrammarLesson(selectedTopic);
          setLesson(newLesson);
        } catch (error) {
          console.error(`Error fetching lesson for ${selectedTopic}:`, error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchLesson();
    }
  }, [selectedTopic, view]);
  
  const handleTopicSelect = (topic: string) => {
    if (topic === "Tenses") {
        setView('tense_category');
    } else {
        setSelectedTopic(topic);
        setView('lesson');
    }
  };

  const handleTenseTopicSelect = (topic: string) => {
    setSelectedTopic(topic);
    setView('lesson');
  };

  const handleCheckAnswer = (exerciseIndex: number) => {
    const exercise = lesson?.exercises[exerciseIndex];
    const userAnswer = userAnswers[exerciseIndex];
    if (!exercise || !userAnswer) return;

    const isCorrect = userAnswer.trim().toLowerCase() === exercise.correctAnswer.toLowerCase();
    const feedbackText = isCorrect
      ? `🎉 Correct! +1 point!`
      : `💡 Not quite. The correct answer is "${exercise.correctAnswer}". ${exercise.explanationOnWrong || ''}`;
    
    setFeedback(prev => ({ ...prev, [exerciseIndex]: { isCorrect, text: feedbackText } }));
    if(isCorrect) {
        addScore(1);
    }
  };

  const renderTopicSelection = () => (
    <div>
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Select a topic to begin:</h3>
        <div className="flex flex-wrap gap-3">
        {GRAMMAR_TOPICS.map(topic => (
            <button key={topic} onClick={() => handleTopicSelect(topic)} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg transition">
            {topic}
            </button>
        ))}
        </div>
        <button onClick={onComplete} className="mt-8 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
        Back to Menu
        </button>
    </div>
  );

  const renderTenseCategorySelection = () => (
    <div>
        <div className="flex items-center gap-4 mb-4">
             <button onClick={() => setView('topic')} className="text-sm text-blue-600 hover:underline">← Back to Topics</button>
             <h3 className="text-xl font-semibold text-gray-700">Select a Tense Category:</h3>
        </div>
        <div className="space-y-4">
            {TENSES_STRUCTURE.categories.map(cat => (
                 <div key={cat.title} className="p-4 border rounded-lg">
                    <h4 className="font-bold text-lg text-yellow-800">{cat.title}</h4>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {cat.topics.map(topic => (
                            <button key={topic} onClick={() => handleTenseTopicSelect(topic)} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-1 px-3 rounded-full text-sm">
                                {topic}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    </div>
  );

  const renderLesson = () => {
    if (isLoading) return <Loader text={`Preparing lesson on ${selectedTopic}...`} />;
    if (!lesson) return <p className="text-red-500">Could not load the lesson. Please go back and try again.</p>;

    const totalSteps = 1 + lesson.exercises.length; // 1 for explanation
    const currentExerciseIndex = currentStep - 1;
    const currentExercise = lesson.exercises[currentExerciseIndex];

    return (
        <div>
            <div className="flex items-center gap-4 mb-4">
                <button onClick={() => lesson.topic.includes("Tense") ? setView('tense_category') : setView('topic')} className="text-sm text-blue-600 hover:underline">← Back</button>
                <h3 className="text-2xl font-bold text-yellow-700">{lesson.topic}</h3>
            </div>
            
            {/* Content Area */}
            {currentStep === 0 ? (
                // Explanation View
                <div className="space-y-4 animate-fade-in">
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <h4 className="font-bold mb-2 text-yellow-900">Explanation (English)</h4>
                        <p>{lesson.explanation_en}</p>
                        <h4 className="font-bold mt-3 mb-2 text-yellow-900">Rules</h4>
                        <ul className="list-disc list-inside space-y-1">{lesson.rules_en.map((rule, i) => <li key={i}>{rule}</li>)}</ul>
                    </div>
                     <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                        <h4 className="font-bold mb-2 text-orange-900">Explanation (Hindi)</h4>
                        <p>{lesson.explanation_hi}</p>
                         <h4 className="font-bold mt-3 mb-2 text-orange-900">Rules</h4>
                        <ul className="list-disc list-inside space-y-1">{lesson.rules_hi.map((rule, i) => <li key={i}>{rule}</li>)}</ul>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-bold mb-2 text-blue-900">Examples</h4>
                        <ul className="space-y-2">{lesson.examples.map((ex, i) => <li key={i}><p className="font-semibold">{ex.en}</p><p className="text-sm text-gray-600">{ex.hi}</p></li>)}</ul>
                    </div>
                </div>
            ) : (
                // Exercise View
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in">
                    <h4 className="font-bold mb-2">Exercise {currentStep}/{totalSteps-1}: <span className="capitalize">{currentExercise.type.replace(/_/g, ' ')}</span></h4>
                    <p className="mb-3 text-gray-800">{currentExercise.question}</p>
                    <input 
                        type="text"
                        value={userAnswers[currentExerciseIndex] || ''}
                        onChange={(e) => setUserAnswers(prev => ({...prev, [currentExerciseIndex]: e.target.value}))}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                        placeholder="Type your answer..."
                        disabled={!!feedback[currentExerciseIndex]}
                    />
                    <button onClick={() => handleCheckAnswer(currentExerciseIndex)} disabled={!userAnswers[currentExerciseIndex] || !!feedback[currentExerciseIndex]} className="mt-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition disabled:bg-gray-400">
                        Check Answer
                    </button>
                    {feedback[currentExerciseIndex] && (
                        <div className={`mt-4 p-3 rounded-lg ${feedback[currentExerciseIndex].isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            <p className="font-semibold">{feedback[currentExerciseIndex].text}</p>
                        </div>
                    )}
                </div>
            )}
            
            {/* Navigation */}
            <div className="mt-8 flex justify-between items-center">
                <button onClick={() => setCurrentStep(s => s - 1)} disabled={currentStep === 0} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-gray-300">
                    Back
                </button>
                <span className="text-sm text-gray-500">{currentStep === 0 ? "Explanation" : `Exercise ${currentStep}`} of {totalSteps-1}</span>
                <button onClick={() => setCurrentStep(s => s + 1)} disabled={currentStep >= totalSteps - 1} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-gray-300">
                    Next
                </button>
            </div>
        </div>
    )
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-3xl mx-auto animate-fade-in min-h-[400px]">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Grammar Practice 📝</h2>
      {view === 'topic' && renderTopicSelection()}
      {view === 'tense_category' && renderTenseCategorySelection()}
      {view === 'lesson' && renderLesson()}
    </div>
  );
};

export default GrammarActivity;