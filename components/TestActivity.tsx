import React, { useState, useEffect } from 'react';
import { generateDailyTest, generateWeeklyTest, generateMonthlyTest, evaluateWritingForTest } from '../services/geminiService';
import { TrialTest, TestQuestionType, TestRecord, User, TestQuestion } from '../types';
import Loader from './Loader';
import Celebration from './Celebration';

interface TestActivityProps {
  onComplete: () => void;
  addScore: (points: number) => void;
  user: User;
  testType: 'daily' | 'weekly' | 'monthly';
}

const TEST_RECORDS_KEY = 'english_practice_test_records';
const USER_TEST_TIMESTAMP_KEY_PREFIX = 'english_practice_test_timestamp_';

const TEST_CONFIG = {
    daily: {
        title: "Daily Test",
        fetcher: generateDailyTest,
        cooldown: 24 * 60 * 60 * 1000, // 1 day
    },
    weekly: {
        title: "Weekly Test",
        fetcher: generateWeeklyTest,
        cooldown: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
    monthly: {
        title: "Monthly Test",
        fetcher: generateMonthlyTest,
        cooldown: 30 * 24 * 60 * 60 * 1000, // 30 days
    }
}

const TestActivity: React.FC<TestActivityProps> = ({ onComplete, addScore, user, testType }) => {
    const [testState, setTestState] = useState<'checking' | 'loading' | 'taken' | 'error' | 'ongoing' | 'evaluating' | 'finished'>('checking');
    const [testData, setTestData] = useState<TrialTest | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
    const [writingFeedback, setWritingFeedback] = useState<Record<number, string>>({});
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [finalScore, setFinalScore] = useState(0);
    const [totalPoints, setTotalPoints] = useState(0);
    const [showCelebration, setShowCelebration] = useState(false);

    useEffect(() => {
        const config = TEST_CONFIG[testType];
        const userTestTimestampKey = `${USER_TEST_TIMESTAMP_KEY_PREFIX}${testType}_${user.id}`;
        const lastTaken = localStorage.getItem(userTestTimestampKey);

        if (lastTaken) {
            const timeSince = Date.now() - parseInt(lastTaken, 10);
            if (timeSince < config.cooldown) {
                const remaining = config.cooldown - timeSince;
                const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
                const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                setTimeLeft(days > 0 ? `${days}d ${hours}h` : `${hours}h ${minutes}m`);
                setTestState('taken');
                return;
            }
        }
        
        setTestState('loading');
        config.fetcher()
            .then(data => {
                setTestData(data);
                setTotalPoints(data.questions.reduce((sum, q) => sum + q.points, 0));
                setTestState('ongoing');
            })
            .catch(err => {
                console.error(`Failed to generate ${testType} test`, err);
                setTestState('error');
            });
    }, [user.id, testType]);

    const handleAnswer = (answer: string) => {
        setUserAnswers(prev => ({ ...prev, [currentQuestionIndex]: answer }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < (testData?.questions.length ?? 0) - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };
    
    const handleBack = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };
    
    const handleSubmit = async () => {
        if (!testData) return;
        setTestState('evaluating');
        
        let score = 0;
        let weakAreas = new Set<string>();
        const writingFeedbackMap: Record<number, string> = {};
        const calculatedTotalPoints = testData.questions.reduce((sum, q) => sum + q.points, 0);

        for (let i = 0; i < testData.questions.length; i++) {
            const question = testData.questions[i];
            const userAnswer = userAnswers[i] || '';
            
            if (question.type === TestQuestionType.Writing) {
                try {
                    const writingResult = await evaluateWritingForTest(question.question, userAnswer);
                    score += writingResult.score;
                    writingFeedbackMap[i] = writingResult.feedback;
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
        
        setFinalScore(score);
        setWritingFeedback(writingFeedbackMap);
        addScore(score);
        
        if (score > 0 && score === calculatedTotalPoints) {
            setShowCelebration(true);
        }

        const passingThreshold = 0.6; // 60% to pass
        const status = (score / calculatedTotalPoints) >= passingThreshold ? 'Pass' : 'Needs Improvement';

        const record: TestRecord = {
            id: new Date().toISOString() + user.id, // Unique ID
            userId: user.id,
            userName: user.name,
            userEmail: user.email,
            testTitle: testData.title,
            score: score,
            totalPoints: calculatedTotalPoints,
            date: new Date().toISOString(),
            weakAreas: [...weakAreas],
            status: status,
        };

        const existingRecordsRaw = localStorage.getItem(TEST_RECORDS_KEY);
        const existingRecords: TestRecord[] = existingRecordsRaw ? JSON.parse(existingRecordsRaw) : [];
        existingRecords.push(record);
        localStorage.setItem(TEST_RECORDS_KEY, JSON.stringify(existingRecords));
        
        setTestState('finished');
        const userTestTimestampKey = `${USER_TEST_TIMESTAMP_KEY_PREFIX}${testType}_${user.id}`;
        localStorage.setItem(userTestTimestampKey, Date.now().toString());
    };
    
    const renderQuestionResult = (q: TestQuestion, index: number) => {
        const userAnswer = userAnswers[index];
        const isCorrect = q.correctAnswer ? userAnswer?.toLowerCase() === q.correctAnswer.toLowerCase() : false;

        return (
            <div key={index} className={`p-4 rounded-lg border-2 ${isCorrect ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'}`}>
                <p className="font-semibold">{index + 1}. {q.question} ({q.points} pts)</p>
                {q.type === TestQuestionType.Writing ? (
                    <>
                        <p className="mt-2 text-sm text-gray-600">Your Answer: <em className="text-gray-800">"{userAnswer}"</em></p>
                        <div className="mt-2 p-2 bg-yellow-100 rounded text-sm">
                            <strong>Feedback:</strong> {writingFeedback[index]}
                        </div>
                    </>
                ) : (
                     <>
                        <p className={`mt-2 text-sm ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                            Your Answer: {userAnswer || "No answer"} {isCorrect ? '✅' : '❌'}
                        </p>
                        {!isCorrect && <p className="mt-1 text-sm text-gray-700">Correct Answer: {q.correctAnswer}</p>}
                        {q.explanation && <p className="mt-1 text-xs text-gray-600">💡 {q.explanation}</p>}
                    </>
                )}
            </div>
        )
    }

    if (testState === 'checking' || testState === 'loading') {
        return <Loader text={`Preparing your ${TEST_CONFIG[testType].title}...`} />;
    }
    
    if (testState === 'evaluating') {
        return <Loader text="Evaluating your answers..." />;
    }

    if (testState === 'taken') {
        return (
            <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto text-center animate-fade-in">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">{TEST_CONFIG[testType].title} Completed! 🎉</h2>
                <p className="text-gray-600">You've completed your {testType} test. Come back in <strong>{timeLeft}</strong> for a new one!</p>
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
            <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-3xl mx-auto animate-fade-in">
                {showCelebration && <Celebration onComplete={() => setShowCelebration(false)} />}
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Test Results! 📊</h2>
                    <div className="mt-4 inline-block p-4 bg-pink-100 rounded-lg border-2 border-pink-300">
                        <h3 className="text-4xl font-bold text-pink-800">{finalScore} / {totalPoints}</h3>
                    </div>
                </div>
                <div className="space-y-4">
                    {testData?.questions.map(renderQuestionResult)}
                </div>
                <button onClick={onComplete} className="mt-8 mx-auto block bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg transition">
                    Back to Menu
                </button>
            </div>
        );
    }
    
    const currentQuestion = testData?.questions[currentQuestionIndex];
    if (!currentQuestion) return null;

    return (
        <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-2xl mx-auto animate-fade-in">
            <div className="flex justify-between items-baseline">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{testData?.title}</h2>
                <button onClick={onComplete} className="text-sm text-gray-500 hover:underline">Exit Test</button>
            </div>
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
                <button onClick={handleBack} disabled={currentQuestionIndex === 0} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-gray-300">
                  ← Back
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