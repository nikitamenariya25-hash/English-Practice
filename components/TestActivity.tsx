import React, { useState, useEffect } from 'react';
import { generateTrialTest, evaluateWritingForTest } from '../services/geminiService';
import { TrialTest, TestQuestionType, TestRecord } from '../types';
import Loader from './Loader';

interface TestActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
}

const TEST_TIMESTAMP_KEY = 'english_practice_test_timestamp';
const TEST_RECORDS_KEY = 'english_practice_test_records';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const TestActivity: React.FC<TestActivityProps> = ({ onComplete, addScore }) => {
    const [testState, setTestState] = useState<'checking' | 'loading' | 'taken' | 'error' | 'ongoing' | 'evaluating' | 'finished' | 'collecting_name'>('checking');
    const [testData, setTestData] = useState<TrialTest | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
    const [userName, setUserName] = useState('');
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [finalScore, setFinalScore] = useState(0);
    const [totalPoints, setTotalPoints] = useState(0);
    const [feedback, setFeedback] = useState('');

    useEffect(() => {
        const lastTaken = localStorage.getItem(TEST_TIMESTAMP_KEY);
        if (lastTaken) {
            const timeSince = Date.now() - parseInt(lastTaken, 10);
            if (timeSince < ONE_DAY_MS) {
                const remaining = ONE_DAY_MS - timeSince;
                const hours = Math.floor(remaining / (1000 * 60 * 60));
                const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                setTimeLeft(`${hours}h ${minutes}m`);
                setTestState('taken');
                return;
            }
        }
        setTestState('collecting_name');
    }, []);

    const handleNameSubmit = () => {
        if (!userName.trim()) {
            alert("Please enter your name.");
            return;
        }
        setTestState('loading');
        generateTrialTest()
            .then(data => {
                setTestData(data);
                setTotalPoints(data.questions.reduce((sum, q) => sum + q.points, 0));
                setTestState('ongoing');
            })
            .catch(err => {
                console.error("Failed to generate test", err);
                setTestState('error');
            });
    };

    const handleAnswer = (answer: string) => {
        setUserAnswers(prev => ({ ...prev, [currentQuestionIndex]: answer }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < (testData?.questions.length ?? 0) - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };
    
    const handleSubmit = async () => {
        if (!testData) return;
        setTestState('evaluating');
        
        let score = 0;
        let weakAreas = new Set<string>();

        for (let i = 0; i < testData.questions.length; i++) {
            const question = testData.questions[i];
            const userAnswer = userAnswers[i] || '';
            
            if (question.type === TestQuestionType.Writing) {
                try {
                    const writingResult = await evaluateWritingForTest(question.question, userAnswer);
                    score += writingResult.score;
                    if (writingResult.score <= (question.points / 2)) weakAreas.add(question.type);
                } catch (e) {
                    console.error("Error evaluating writing", e);
                    weakAreas.add(question.type);
                }
            } else {
                if (userAnswer.toLowerCase() === question.correctAnswer?.toLowerCase()) {
                    score += question.points;
                } else {
                    weakAreas.add(question.type);
                }
            }
        }
        
        const feedbackMessage = `You scored ${score}/${totalPoints} points 🎯. Keep practicing! 💡`;
        
        setFinalScore(score);
        addScore(score);
        setFeedback(feedbackMessage);
        
        const record: TestRecord = {
            userName: userName,
            score: score,
            totalPoints: totalPoints,
            date: new Date().toISOString(),
            weakAreas: [...weakAreas],
        };

        const existingRecordsRaw = localStorage.getItem(TEST_RECORDS_KEY);
        const existingRecords: TestRecord[] = existingRecordsRaw ? JSON.parse(existingRecordsRaw) : [];
        existingRecords.push(record);
        localStorage.setItem(TEST_RECORDS_KEY, JSON.stringify(existingRecords));
        
        setTestState('finished');
        localStorage.setItem(TEST_TIMESTAMP_KEY, Date.now().toString());
    };
    
    if (testState === 'checking' || testState === 'loading') {
        return <Loader text="Preparing your 1-Day Trial Test..." />;
    }
    
    if (testState === 'evaluating') {
        return <Loader text="Evaluating your answers..." />;
    }

    if (testState === 'collecting_name') {
        return (
             <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-lg mx-auto text-center animate-fade-in">
                 <h2 className="text-2xl font-bold text-gray-800 mb-4">Ready for the Test?</h2>
                 <p className="text-gray-600 mb-6">Please enter your name to start the test. This will be used to track your progress.</p>
                 <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full p-3 border border-gray-300 rounded-lg mb-6 focus:ring-2 focus:ring-pink-500"
                    onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                 />
                 <button onClick={handleNameSubmit} className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-4 rounded-lg transition">
                    Start Test
                 </button>
             </div>
        );
    }

    if (testState === 'taken') {
        return (
            <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto text-center animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Trial Test Completed! 🎉</h2>
                <p className="text-gray-600">You've completed your trial for today. Come back in <strong>{timeLeft}</strong> for a new test!</p>
                <button onClick={onComplete} className="mt-8 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
                    Back to Menu
                </button>
            </div>
        );
    }
    
    if (testState === 'error') {
         return (
            <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto text-center animate-fade-in">
                <h2 className="text-2xl font-bold text-red-600 mb-4">Oops! 😢</h2>
                <p className="text-gray-600">We couldn't prepare the test right now. Please try again later.</p>
                <button onClick={onComplete} className="mt-8 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
                    Back to Menu
                </button>
            </div>
        );
    }

    if (testState === 'finished') {
         return (
            <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto text-center animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Test Results! 📊</h2>
                <div className="p-8 bg-pink-100 rounded-lg border-2 border-pink-300">
                    <h3 className="text-4xl font-bold text-pink-800 mb-4">{finalScore} / {totalPoints}</h3>
                    <p className="text-pink-700 text-lg">{feedback}</p>
                </div>
                <button onClick={onComplete} className="mt-8 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
                    Back to Menu
                </button>
            </div>
        );
    }
    
    const currentQuestion = testData?.questions[currentQuestionIndex];
    if (!currentQuestion) return null;

    return (
        <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">{testData?.title}</h2>
            <p className="text-gray-500 mb-4">Question {currentQuestionIndex + 1} of {testData?.questions.length}</p>
            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
                <div className="bg-pink-500 h-2.5 rounded-full" style={{ width: `${((currentQuestionIndex + 1) / (testData?.questions.length ?? 1)) * 100}%` }}></div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border min-h-[200px]">
                <h3 className="font-bold text-lg mb-2 capitalize">{currentQuestion.type.toLowerCase()} ({currentQuestion.points} points)</h3>
                {currentQuestion.passage && <p className="mb-4 p-3 bg-gray-100 rounded-md italic">"{currentQuestion.passage}"</p>}
                <p className="text-gray-800 mb-4">{currentQuestion.question}</p>
                {currentQuestion.type === TestQuestionType.Writing ? (
                    <textarea value={userAnswers[currentQuestionIndex] || ''} onChange={e => handleAnswer(e.target.value)} rows={5} className="w-full p-2 border rounded focus:ring-2 focus:ring-pink-500 focus:outline-none" placeholder="Your answer..."/>
                ) : (
                    <div className="space-y-2">
                        {currentQuestion.options?.map(opt => (
                            <button key={opt} onClick={() => handleAnswer(opt)} className={`w-full text-left p-3 rounded-lg border-2 transition ${userAnswers[currentQuestionIndex] === opt ? 'bg-pink-200 border-pink-400' : 'bg-white hover:bg-gray-100 border-gray-300'}`}>
                                {opt}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="mt-8 flex justify-between items-center">
                <button onClick={onComplete} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition">
                  Back to Menu
                </button>
                {currentQuestionIndex < (testData?.questions.length ?? 0) - 1 ? (
                    <button onClick={handleNext} disabled={!userAnswers[currentQuestionIndex]} className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-gray-400">
                        Next →
                    </button>
                ) : (
                    <button onClick={handleSubmit} disabled={!userAnswers[currentQuestionIndex]} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-gray-400">
                        Submit Test
                    </button>
                )}
            </div>
        </div>
    );
};

export default TestActivity;