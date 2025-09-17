import React, { useState, useEffect, useMemo } from 'react';
import { TestRecord } from '../types';

const TEST_RECORDS_KEY = 'english_practice_test_records';

interface ProgressViewProps {
    onComplete: () => void;
}

const ProgressView: React.FC<ProgressViewProps> = ({ onComplete }) => {
    const [records, setRecords] = useState<TestRecord[]>([]);

    useEffect(() => {
        const data = localStorage.getItem(TEST_RECORDS_KEY);
        if (data) {
            setRecords(JSON.parse(data).sort((a: TestRecord, b: TestRecord) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        }
    }, []);

    const summary = useMemo(() => {
        const now = new Date();
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        
        const weeklyRecords = records.filter(r => new Date(r.date) >= oneWeekAgo);

        if (weeklyRecords.length === 0) return null;

        const totalTests = weeklyRecords.length;
        const totalScoreSum = weeklyRecords.reduce((sum, r) => sum + r.score, 0);
        const totalPossibleSum = weeklyRecords.reduce((sum, r) => sum + r.totalPoints, 0);
        
        const avgScore = (totalScoreSum / totalTests).toFixed(1);
        const avgTotal = (totalPossibleSum / totalTests).toFixed(0);
        const averageScoreString = `${avgScore} / ${avgTotal}`;
        
        const weaknessCounts = weeklyRecords
            .flatMap(r => r.weakAreas)
            .reduce((acc, area) => {
                acc[area] = (acc[area] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

        const mostCommonWeakness = Object.entries(weaknessCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || 'None';

        return {
            totalTests,
            averageScore: averageScoreString,
            mostCommonWeakness,
        };
    }, [records]);

    return (
        <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-4xl mx-auto animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Test Progress Records 📈</h2>

            {records.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No test records found yet. Take a test from the main menu to see your progress!</p>
            ) : (
                <>
                    {summary ? (
                        <div className="mb-8 p-4 bg-teal-50 border border-teal-200 rounded-lg">
                            <h3 className="text-xl font-bold text-teal-800 mb-3">This Week's Summary</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                <div>
                                    <p className="text-3xl font-bold text-teal-700">{summary.totalTests}</p>
                                    <p className="text-sm text-teal-600">Tests This Week</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-bold text-teal-700">{summary.averageScore} 🎯</p>
                                    <p className="text-sm text-teal-600">Average Score</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-bold text-teal-700 capitalize">{summary.mostCommonWeakness}</p>
                                    <p className="text-sm text-teal-600">Most Common Mistake</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="mb-8 p-4 bg-teal-50 border border-teal-200 rounded-lg text-center">
                            <p className="text-teal-800">No tests taken in the last week. Take a test to see your weekly summary!</p>
                        </div>
                    )}
                    
                    <div>
                        <h3 className="text-xl font-semibold text-gray-700 mb-4">All Attempts:</h3>
                        <ol className="space-y-4 list-decimal list-inside">
                             {records.map((record, index) => (
                                <li key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-gray-700 marker:font-bold marker:text-gray-600">
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center ml-[-1.5rem] pl-2">
                                        <div className="mb-2 sm:mb-0">
                                            <p className="font-bold text-lg text-gray-800">{record.userName}</p>
                                            <p className="text-sm text-gray-500">{new Date(record.date).toLocaleString()}</p>
                                        </div>
                                         <div className="text-lg font-bold text-gray-800 bg-gray-200 px-4 py-2 rounded-md self-start sm:self-center">
                                            Score: {record.score} / {record.totalPoints}
                                        </div>
                                    </div>
                                    <div className="mt-2 ml-[-1.5rem] pl-2">
                                        <p className="font-semibold text-gray-700">Weak Topics: <span className="text-red-600 font-normal">{record.weakAreas.length > 0 ? record.weakAreas.join(', ') : 'None! Great job!'}</span></p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </>
            )}

            <div className="mt-8 flex justify-center">
                <button onClick={onComplete} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg transition">
                  Back to Menu
                </button>
            </div>
        </div>
    );
};

export default ProgressView;
