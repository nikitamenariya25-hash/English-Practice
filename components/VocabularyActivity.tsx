
import React, { useState, useEffect, useCallback } from 'react';
import { generateVocabularyWord } from '../services/geminiService';
import { VocabularyWord } from '../types';
import Loader from './Loader';

interface VocabularyActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
}

const VocabularyActivity: React.FC<VocabularyActivityProps> = ({ onComplete, addScore }) => {
  const [wordData, setWordData] = useState<VocabularyWord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const fetchWord = useCallback(async () => {
    setIsLoading(true);
    try {
      const newWord = await generateVocabularyWord();
      setWordData(newWord);
      addScore(1); // Point for learning
    } catch (error) {
      console.error("Error fetching vocabulary word:", error);
    } finally {
      setIsLoading(false);
    }
  }, [addScore]);

  useEffect(() => {
    fetchWord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return <Loader text="Finding a new word for you..." />;
  }

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Vocabulary Builder 📖</h2>
      
      {wordData ? (
        <div className="space-y-4">
          <div className="text-center p-6 bg-purple-100 rounded-lg border-2 border-purple-300">
            <h3 className="text-4xl font-bold text-purple-800 capitalize">{wordData.word}</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
                <p><strong className="text-gray-700">English Meaning:</strong> {wordData.englishMeaning}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
                <p><strong className="text-gray-700">Hindi Meaning:</strong> {wordData.hindiMeaning}</p>
            </div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p><strong className="text-blue-800">Example:</strong> <em>"{wordData.example}"</em></p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-green-50 p-4 rounded-lg">
                <p><strong className="text-green-800">Synonym:</strong> {wordData.synonym}</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
                <p><strong className="text-red-800">Antonym:</strong> {wordData.antonym}</p>
            </div>
          </div>
          <p className="text-center text-gray-600 pt-4">Try using this word in a sentence today! ✨</p>
        </div>
      ) : (
        <p className="text-center text-red-500">Could not load a word. Please try again.</p>
      )}

      <div className="mt-8 flex justify-between items-center">
        <button onClick={onComplete} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
          Back to Menu
        </button>
        <button onClick={fetchWord} className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg transition">
          Get New Word
        </button>
      </div>
    </div>
  );
};

export default VocabularyActivity;
