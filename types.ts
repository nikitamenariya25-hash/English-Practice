export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Stored for simulation, would be hashed on a backend
}

export enum ActivityType {
  MainMenu = 'MAIN_MENU',
  Listening = 'LISTENING',
  Speaking = 'SPEAKING',
  Writing = 'WRITING',
  Vocabulary = 'VOCABULARY',
  Grammar = 'GRAMMAR',
  Reading = 'READING',
  DailyTest = 'DAILY_TEST',
  WeeklyTest = 'WEEKLY_TEST',
  MonthlyTest = 'MONTHLY_TEST',
  Progress = 'PROGRESS',
}

export interface TestRecord {
  id: string; // Unique ID for each record
  userId: string;
  userName: string;
  userEmail: string; // Added user email
  testTitle: string;
  score: number;
  totalPoints: number;
  date: string;
  weakAreas: string[];
  status: 'Pass' | 'Needs Improvement'; // Added status
}

export interface VocabularyWord {
  word: string;
  englishMeaning: string;
  hindiMeaning: string;
  example: {
    en: string;
    hi: string;
  };
  synonyms: string[];
}

export interface VocabularyQuiz {
    hindiWord: string;
    englishWord: string;
    englishExample: string;
}

export interface ListeningQuiz {
  sentence: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface ReadingPassage {
    passage: string;
    questions: {
        question: string;
        options: string[];
        correctAnswer: string;
        explanation: string;
    }[];
}

export interface GrammarExercise {
    type: 'fill-in-the-blank' | 'translate-hi-en';
    question: string;
    correctAnswer: string;
    explanationOnWrong?: string;
}

export interface GrammarLesson {
    topic: string;
    explanation_en: string;
    explanation_hi: string;
    rules_en: string[];
    rules_hi: string[];
    examples: {
        en: string;
        hi: string;
    }[];
    exercises: GrammarExercise[];
}


export enum TestQuestionType {
    Grammar = 'GRAMMAR',
    Vocabulary = 'VOCABULARY',
    Reading = 'READING',
    Writing = 'WRITING',
}

export interface TestQuestion {
    type: TestQuestionType;
    question: string;
    passage?: string; // for reading
    options?: string[]; // for multiple choice
    correctAnswer?: string; // for auto-graded questions
    explanation?: string; // for providing feedback
    points: number;
}

export interface TrialTest {
    title: string;
    questions: TestQuestion[];
}

export type WritingExercise = 
    | { type: 'prompts'; prompts: string[] }
    | { type: 'translation'; paragraph_hi: string; topic: string };