export enum ActivityType {
  MainMenu = 'MAIN_MENU',
  Listening = 'LISTENING',
  Speaking = 'SPEAKING',
  Writing = 'WRITING',
  Vocabulary = 'VOCABULARY',
  Grammar = 'GRAMMAR',
  Reading = 'READING',
  Test = 'TEST',
  Progress = 'PROGRESS',
}

export interface TestRecord {
  userName: string;
  score: number;
  totalPoints: number;
  date: string;
  weakAreas: string[];
}

export interface VocabularyWord {
  word: string;
  englishMeaning: string;
  hindiMeaning: string;
  example: string;
  synonym: string;
  antonym: string;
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

export interface GrammarLesson {
    explanation: string;
    question: string;
    questionType: 'fill-in-the-blank' | 'multiple-choice';
    options?: string[];
    correctAnswer: string;
    explanationOnWrong: string;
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
    points: number;
}

export interface TrialTest {
    title: string;
    questions: TestQuestion[];
}