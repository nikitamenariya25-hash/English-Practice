import React, { useState, useEffect, useMemo } from 'react';
import { TestRecord, User } from '../types';
import { TrashIcon } from './Icons';

const TEST_RECORDS_KEY = 'english_practice_test_records';

interface ProgressViewProps {
    onComplete: () => void;
    user: User;
}

const ProgressView: React.FC<ProgressViewProps> = ({ onComplete, user }) => {
    const [allRecords, setAllRecords] = useState<TestRecord[]>([]);
    const [isAdminView, setIsAdminView] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: keyof TestRecord; direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });

    useEffect(() => {
        const data = localStorage.getItem(TEST_RECORDS_KEY);
        if (data) {
            setAllRecords(JSON.parse(data));
        }
    }, []);

    const isAdmin = user.name.toLowerCase() === 'admin';

    const displayedRecords = useMemo(() => {
        const recordsToView = isAdminView ? allRecords : allRecords.filter(r => r.userId === user.id);

        const filteredRecords = recordsToView.filter(r =>
            r.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
        );

        return [...filteredRecords].sort((a, b) => {
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];

            if (sortConfig.key === 'score') {
                const aPercent = a.totalPoints > 0 ? a.score / a.totalPoints : 0;
                const bPercent = b.totalPoints > 0 ? b.score / b.totalPoints : 0;
                if (aPercent < bPercent) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aPercent > bPercent) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            }

            // FIX: Add type check for string comparison to avoid errors with non-comparable types like arrays.
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }, [allRecords, user.id, isAdminView, searchTerm, sortConfig]);

    const handleSort = (key: keyof TestRecord) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
        }));
    };

    const handleDelete = (recordId: string) => {
        if (window.confirm("Are you sure you want to delete this test record permanently? This action cannot be undone.")) {
            const updatedRecords = allRecords.filter(r => r.id !== recordId);
            setAllRecords(updatedRecords);
            localStorage.setItem(TEST_RECORDS_KEY, JSON.stringify(updatedRecords));
        }
    };

    const summary = useMemo(() => {
        const summarySource = isAdminView ? allRecords : allRecords.filter(r => r.userId === user.id);
        const today = new Date();
        const oneWeekAgo = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7);
        const weeklyRecords = summarySource.filter(r => new Date(r.date) >= oneWeekAgo);

        if (weeklyRecords.length === 0) return null;

        const totalTests = weeklyRecords.length;
        const totalScoreSum = weeklyRecords.reduce((sum, r) => sum + r.score, 0);
        const totalPossibleSum = weeklyRecords.reduce((sum, r) => sum + r.totalPoints, 0);
        const avgScore = totalTests > 0 ? (totalScoreSum / totalTests).toFixed(1) : 0;
        const avgTotal = totalTests > 0 ? (totalPossibleSum / totalTests).toFixed(0) : 0;
        
        const weaknessCounts = weeklyRecords.flatMap(r => r.weakAreas).reduce((acc, area) => {
            acc[area] = (acc[area] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const mostCommonWeakness = Object.keys(weaknessCounts).length > 0
            ? Object.entries(weaknessCounts).sort(([, a], [, b]) => b - a)[0][0]
            : 'None';

        return {
            totalTests,
            averageScore: `${avgScore} / ${avgTotal}`,
            mostCommonWeakness,
        };
    }, [allRecords, user.id, isAdminView]);
    
    return (
        <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-4xl mx-auto animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                    {isAdminView ? "All Users' Progress" : `${user.name}'s Test Progress`} 📈
                </h2>
                {isAdmin && (
                    <button onClick={() => setIsAdminView(!isAdminView)} className="bg-purple-500 hover:bg-purple-600 text-white font-semibold py-2 px-4 rounded-lg text-sm">
                        {isAdminView ? "View My Progress" : "View All Users"}
                    </button>
                )}
            </div>
            
            {isAdmin && isAdminView && (
                <div className="p-4 bg-gray-100 rounded-lg mb-6 flex flex-col md:flex-row gap-4 items-center">
                    <input 
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full md:w-1/3 px-4 py-2 border rounded-lg"
                    />
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-700">Sort by:</span>
                        <button onClick={() => handleSort('date')} className={`px-3 py-1 border rounded-md shadow-sm hover:bg-gray-50 text-sm ${sortConfig.key === 'date' ? 'bg-blue-100 text-blue-700' : 'bg-white'}`}>Date</button>
                        <button onClick={() => handleSort('userName')} className={`px-3 py-1 border rounded-md shadow-sm hover:bg-gray-50 text-sm ${sortConfig.key === 'userName' ? 'bg-blue-100 text-blue-700' : 'bg-white'}`}>User</button>
                        <button onClick={() => handleSort('score')} className={`px-3 py-1 border rounded-md shadow-sm hover:bg-gray-50 text-sm ${sortConfig.key === 'score' ? 'bg-blue-100 text-blue-700' : 'bg-white'}`}>Score</button>
                    </div>
                </div>
            )}

            {displayedRecords.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                    {searchTerm ? "No records match your search." : "No test records found. Take a test from the main menu!"}
                </p>
            ) : (
                <>
                    {summary ? (
                        <div className="mb-8 p-4 bg-teal-50 border border-teal-200 rounded-lg">
                            <h3 className="text-xl font-bold text-teal-800 mb-3">{isAdminView ? "All Users' Week in Review" : "Your Week in Review"}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                <div><p className="text-3xl font-bold text-teal-700">{summary.totalTests}</p><p className="text-sm text-teal-600">Tests Taken</p></div>
                                <div><p className="text-3xl font-bold text-teal-700">{summary.averageScore} 🎯</p><p className="text-sm text-teal-600">Average Score</p></div>
                                <div><p className="text-3xl font-bold text-teal-700 capitalize">{summary.mostCommonWeakness}</p><p className="text-sm text-teal-600">Common Mistake</p></div>
                            </div>
                        </div>
                    ) : (
                        <div className="mb-8 p-4 bg-teal-50 border border-teal-200 rounded-lg text-center">
                            <p className="text-teal-800">No tests taken in the last 7 days. Take one to see a weekly summary!</p>
                        </div>
                    )}
                    
                    <div>
                        <h3 className="text-xl font-semibold text-gray-700 mb-4">Test History:</h3>
                        <ul className="space-y-3">
                            {displayedRecords.map(record => (
                                <li key={record.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                                        <div>
                                            <div className="flex items-center gap-3 flex-wrap">
                                                <span className="font-bold text-lg text-gray-800">{record.testTitle}</span>
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${record.status === 'Pass' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
                                            </div>
                                            {isAdminView && <div className="text-sm text-gray-500 mt-1">
                                                <span>{record.userName}</span> (<span className='italic'>{record.userEmail}</span>)
                                            </div>}
                                            <div className="text-xs text-gray-400 mt-1">{new Date(record.date).toLocaleString('en-GB')}</div>
                                        </div>
                                        <div className="flex items-center gap-4 self-start sm:self-center shrink-0">
                                            <span className="font-bold text-xl text-green-600">{record.score}/{record.totalPoints} 🎯</span>
                                            {isAdminView && (
                                                <button onClick={() => handleDelete(record.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100" title="Delete Record">
                                                    <TrashIcon className="w-5 h-5"/>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    {record.weakAreas.length > 0 && (
                                        <div className="mt-2 pt-2 border-t border-dashed">
                                            <p className="font-semibold text-sm text-gray-700">Areas to Improve: <span className="text-red-600 font-normal">{record.weakAreas.join(', ')}</span></p>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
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
