import React, { useState, useEffect, useCallback } from 'react';
import { generateVocabularyWord, evaluateSentenceWithWord } from '../services/geminiService';
import { VocabularyWord, User } from '../types';
import Loader from './Loader';
import { BackIcon } from './Icons';

interface VocabularyActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
  user: User;
}

const VocabularyActivity: React.FC<VocabularyActivityProps> = ({ onComplete, addScore, user }) => {
    const VOCAB_HISTORY_KEY = `vocabulary_history_${user.id}`;

    const [view, setView] = useState<'learn' | 'review'>('learn');
    const [wordHistory, setWordHistory] = useState<VocabularyWord[]>([]);
    const [currentWord, setCurrentWord] = useState<VocabularyWord | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // State for sentence practice
    const [userSentence, setUserSentence] = useState('');
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [sentenceSubmitted, setSentenceSubmitted] = useState(false);
    const [error, setError] = useState('');

    const fetchNewWord = useCallback(async (currentHistory: VocabularyWord[]) => {
        setIsLoading(true);
        setCurrentWord(null);
        setUserSentence('');
        setFeedback('');
        setError('');
        setSentenceSubmitted(false);
        try {
            const wordsToAvoid = currentHistory.map(w => w.word);
            const newWord = await generateVocabularyWord(wordsToAvoid);
            setCurrentWord(newWord);
            
            const newHistory = [...currentHistory, newWord];
            setWordHistory(newHistory);
            localStorage.setItem(VOCAB_HISTORY_KEY, JSON.stringify(newHistory));
            addScore(1);
        } catch (err) {
            console.error("Error fetching vocabulary word:", err);
            setError("Sorry, I couldn't fetch a new word. Please try again later. 😢");
        } finally {
            setIsLoading(false);
        }
    }, [VOCAB_HISTORY_KEY, addScore]);

    useEffect(() => {
        const savedHistoryRaw = localStorage.getItem(VOCAB_HISTORY_KEY);
        const savedHistory = savedHistoryRaw ? JSON.parse(savedHistoryRaw) : [];
        setWordHistory(savedHistory);
        fetchNewWord(savedHistory);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSentenceSubmit = async () => {
        if (!userSentence.trim() || !currentWord) return;
        setIsEvaluating(true);
        setFeedback('');
        try {
            const result = await evaluateSentenceWithWord(currentWord.word, userSentence);
            setFeedback(result);
            setSentenceSubmitted(true);
            addScore(1);
        } catch (err) {
            console.error("Error evaluating sentence:", err);
            setFeedback("Sorry, I couldn't evaluate your sentence right now.");
        } finally {
            setIsEvaluating(false);
        }
    };
    
    const renderLearnView = () => {
        if (isLoading) return <Loader text="Finding a new word for you..." />;
        if (error) return <p className="text-center text-red-500 p-8">{error}</p>;
        if (!currentWord) return <p className="text-center text-gray-500 p-8">No word available.</p>;

        return (
            <div className="animate-fade-in">
                {/* Word Details */}
                <div className="space-y-4">
                    <div className="text-center p-6 bg-purple-100 rounded-lg border-2 border-purple-300">
                        <h3 className="text-4xl font-bold text-purple-800 capitalize">{currentWord.word}</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <p><strong className="text-gray-700">English Meaning:</strong> {currentWord.englishMeaning}</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <p><strong className="text-gray-700">Hindi Meaning:</strong> {currentWord.hindiMeaning}</p>
                        </div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <p><strong className="text-blue-800">Example (EN):</strong> <em>"{currentWord.example.en}"</em></p>
                        <p className="mt-1"><strong className="text-blue-800">Example (HI):</strong> <em>"{currentWord.example.hi}"</em></p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                        <p><strong className="text-green-800">Synonyms:</strong> <span className="capitalize">{currentWord.synonyms.join(', ')}</span></p>
                    </div>
                </div>

                {/* Sentence Practice */}
                <div className="mt-8 border-t-2 border-dashed pt-6">
                    <h4 className="text-lg font-semibold text-gray-700 mb-2">Practice makes perfect! ✨</h4>
                    <p className="text-gray-600 mb-4">Try making your own sentence with the word "<strong className="text-purple-700">{currentWord.word}</strong>".</p>
                    <textarea 
                        value={userSentence}
                        onChange={(e) => setUserSentence(e.target.value)}
                        placeholder="Write your sentence here..."
                        className="w-full h-24 p-3 bg-gray-100 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        disabled={isEvaluating || sentenceSubmitted}
                    />
                    <div className="text-center mt-4">
                        <button onClick={handleSentenceSubmit} disabled={!userSentence || isEvaluating || sentenceSubmitted} className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-8 rounded-lg transition disabled:bg-gray-400">
                            {isEvaluating ? 'Checking...' : 'Check My Sentence'}
                        </button>
                    </div>
                </div>
                
                {isEvaluating && <Loader text="AI is checking your sentence..." />}

                {feedback && (
                    <div className="mt-6 p-4 rounded-lg bg-yellow-100 text-yellow-800 border border-yellow-200">
                        <h4 className="font-bold mb-2">Feedback ✨</h4>
                        <p className="whitespace-pre-wrap">{feedback}</p>
                    </div>
                )}
            </div>
        );
    };

    const renderReviewView = () => (
        <div className="animate-fade-in">
            <button onClick={() => setView('learn')} className="flex items-center gap-2 text-blue-600 hover:underline font-semibold mb-4">
                <BackIcon className="w-5 h-5" /> Back to Learning
            </button>
            {wordHistory.length === 0 ? (
                 <p className="text-center text-gray-500 py-8">Your word history is empty. Learn some new words first!</p>
            ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {wordHistory.slice().reverse().map((word, index) => (
                         <details key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer">
                            <summary className="font-bold text-lg text-purple-800 capitalize">{word.word}</summary>
                            <div className="mt-4 space-y-2 text-sm">
                                <p><strong>EN Meaning:</strong> {word.englishMeaning}</p>
                                <p><strong>HI Meaning:</strong> {word.hindiMeaning}</p>
                                <p><strong>Example:</strong> "{word.example.en}" ({word.example.hi})</p>
                                <p><strong>Synonyms:</strong> {word.synonyms.join(', ')}</p>
                            </div>
                        </details>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Vocabulary Builder 📖</h2>
                {view === 'learn' && (
                    <button onClick={() => setView('review')} className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 px-4 rounded-lg transition text-sm">
                        🔁 Review Words
                    </button>
                )}
            </div>
            
            {view === 'learn' ? renderLearnView() : renderReviewView()}

            <div className="mt-8 flex justify-between items-center border-t pt-6">
                <button onClick={onComplete} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
                Back to Menu
                </button>
                {view === 'learn' && (
                     <button onClick={() => fetchNewWord(wordHistory)} disabled={isLoading} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-gray-300">
                        {isLoading ? 'Loading...' : 'Next Word →'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default VocabularyActivity;