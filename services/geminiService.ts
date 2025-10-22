import { GoogleGenAI, Type } from "@google/genai";
import { VocabularyWord, ListeningQuiz, ReadingPassage, GrammarLesson, TrialTest, TestQuestionType, WritingExercise, VocabularyQuiz, ActivityType } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

export const generateVocabularyWord = async (avoidWords: string[] = []): Promise<VocabularyWord> => {
  const prompt = `Generate one new English word for a language learner. Avoid these words if possible: ${avoidWords.join(', ')}. Provide its English meaning, Hindi meaning, an example sentence in both English and its Hindi translation, and a list of 2-3 synonyms. Ensure the word is moderately common.`;
  
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          englishMeaning: { type: Type.STRING },
          hindiMeaning: { type: Type.STRING },
          example: {
            type: Type.OBJECT,
            properties: {
              en: { type: Type.STRING },
              hi: { type: Type.STRING }
            },
            required: ["en", "hi"]
          },
          synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["word", "englishMeaning", "hindiMeaning", "example", "synonyms"],
      },
    },
  });

  const parsed = JSON.parse(response.text);
  return parsed as VocabularyWord;
};

export const evaluateSentenceWithWord = async (word: string, sentence: string): Promise<string> => {
    const prompt = `An English learner was asked to create a sentence using the word "${word}".\nTheir sentence is: "${sentence}"\n\nPlease evaluate if the word is used correctly. Provide simple, constructive feedback. If the sentence is good, praise them. If it's incorrect, gently correct it. Keep the tone friendly and supportive.`;
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
};

export const generateVocabularyQuiz = async (): Promise<VocabularyQuiz> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Generate a common Hindi word (written in Roman script, e.g., 'Namaste'), its English translation, and a simple example sentence in English using the translated word. This is for a Hindi-to-English vocabulary quiz.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    hindiWord: { type: Type.STRING, description: "The Hindi word in Roman script." },
                    englishWord: { type: Type.STRING, description: "The correct English translation." },
                    englishExample: { type: Type.STRING, description: "An example sentence using the English word." }
                },
                required: ["hindiWord", "englishWord", "englishExample"]
            }
        }
    });
    return JSON.parse(response.text) as VocabularyQuiz;
};


export const generateListeningQuiz = async (): Promise<ListeningQuiz> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Create a short English sentence for a listening exercise. The sentence should be clear and simple. Then, create a multiple-choice question about the sentence with 3 options. Provide the correct answer and a brief explanation for why it's correct.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    sentence: { type: Type.STRING, description: "The sentence to be spoken." },
                    question: { type: Type.STRING, description: "The multiple-choice question about the sentence." },
                    options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of 3 possible answers." },
                    correctAnswer: { type: Type.STRING, description: "The correct option from the options array." },
                    explanation: { type: Type.STRING, description: "A short explanation for the correct answer." },
                },
                required: ["sentence", "question", "options", "correctAnswer", "explanation"],
            },
        },
    });
    const parsed = JSON.parse(response.text);
    return parsed as ListeningQuiz;
};


export const generateSpeakingQuestions = async (): Promise<string[]> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Generate 3 simple questions as a numbered list to ask an English learner to practice speaking. For example: '1. What is your name?'.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    questions: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "An array of 3 questions in a numbered list."
                    }
                },
                required: ["questions"]
            }
        }
    });
    const parsed = JSON.parse(response.text);
    return parsed.questions;
};

export const evaluateSpeakingAnswer = async (questions: string[], userAnswer: string): Promise<string> => {
    const prompt = `An English learner was asked the following questions:\n${questions.join('\n')}\n\nTheir spoken response (converted to text) was:\n"${userAnswer}"\n\nPlease provide feedback. Politely correct any grammar mistakes, suggest an improved, more natural-sounding version of their answer, and end with an encouraging message like "Great job! Keep practicing 🚀". Format the feedback clearly.`;
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
};

export const generateWritingExercise = async (): Promise<WritingExercise> => {
    if (Math.random() > 0.5) {
        // Generate English prompts
        const response = await ai.models.generateContent({
            model,
            contents: "Generate 3 simple writing prompts as a numbered list for an English learner. Each prompt should ask them to write one sentence about a daily routine topic. For example: '1. Write one line about what you eat for breakfast.'.",
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        prompts: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "An array of 3 writing prompts."
                        }
                    },
                    required: ["prompts"]
                }
            }
        });
        const parsed = JSON.parse(response.text);
        return { type: 'prompts', prompts: parsed.prompts };
    } else {
        // Generate Hindi paragraph for translation
        const response = await ai.models.generateContent({
            model,
            contents: "Write a short Hindi paragraph (5-6 lines) about a daily routine topic, written in Devanagari script. This is for an English learner to translate into English.",
            config: {
                 responseMimeType: "application/json",
                 responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        paragraph_hi: { type: Type.STRING, description: "A 5-6 line Hindi paragraph in Devanagari script." }
                    },
                    required: ["paragraph_hi"]
                 }
            }
        });
        const parsed = JSON.parse(response.text);
        return { type: 'translation', paragraph_hi: parsed.paragraph_hi, topic: 'Daily Routine' };
    }
};

export const evaluateWriting = async (prompts: string[], userAnswer: string): Promise<string> => {
    const prompt = `An English learner was given these writing prompts:\n${prompts.join('\n')}\n\nTheir written answer is:\n"${userAnswer}"\n\nPlease check for grammar and spelling mistakes. Provide corrections and praise them for their effort. Keep the tone friendly and supportive.`;
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
};

export const evaluateTranslation = async (hindiParagraph: string, englishTranslation: string): Promise<string> => {
    const prompt = `An English learner was asked to translate the following Hindi paragraph:\n"${hindiParagraph}"\n\nTheir English translation is:\n"${englishTranslation}"\n\nPlease evaluate the translation. Check for grammatical accuracy and how well it captures the original meaning. Provide constructive feedback and corrections in a friendly, supportive tone.`;
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
};


export const generateGrammarLesson = async (topic: string): Promise<GrammarLesson> => {
    const response = await ai.models.generateContent({
        model,
        contents: `Create a detailed but simple grammar lesson for an English learner on the topic: "${topic}".
        1.  Provide a clear explanation in both simple English and Hindi (using Roman script, e.g., 'Kaise ho?').
        2.  List the key rules for usage in both English and Hindi.
        3.  Give 2-3 clear example sentences, each with an English version and its Hindi translation.
        4.  Create 2 practice exercises: one fill-in-the-blank and one where the user translates a Hindi sentence to English. For each, provide the question and the correct answer.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    topic: { type: Type.STRING },
                    explanation_en: { type: Type.STRING },
                    explanation_hi: { type: Type.STRING },
                    rules_en: { type: Type.ARRAY, items: { type: Type.STRING } },
                    rules_hi: { type: Type.ARRAY, items: { type: Type.STRING } },
                    examples: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                en: { type: Type.STRING },
                                hi: { type: Type.STRING }
                            },
                             required: ["en", "hi"]
                        }
                    },
                    exercises: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                type: { type: Type.STRING, enum: ['fill-in-the-blank', 'translate-hi-en'] },
                                question: { type: Type.STRING },
                                correctAnswer: { type: Type.STRING },
                                explanationOnWrong: { type: Type.STRING, description: "Optional explanation if the user is wrong."}
                            },
                             required: ["type", "question", "correctAnswer"]
                        }
                    }
                },
                required: ["topic", "explanation_en", "explanation_hi", "rules_en", "rules_hi", "examples", "exercises"],
            }
        }
    });
    return JSON.parse(response.text) as GrammarLesson;
};

export const generateReadingPassage = async (): Promise<ReadingPassage> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Write a short reading passage for an English learner (5-6 lines long). Then, create 3-4 multiple-choice comprehension questions about the passage. Each question should have 3 options. Provide the correct answer and a brief explanation for each.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    passage: { type: Type.STRING },
                    questions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                question: { type: Type.STRING },
                                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                correctAnswer: { type: Type.STRING },
                                explanation: { type: Type.STRING }
                            },
                            required: ["question", "options", "correctAnswer", "explanation"]
                        }
                    }
                },
                required: ["passage", "questions"]
            }
        }
    });
    return JSON.parse(response.text) as ReadingPassage;
};

const testQuestionSchema = {
    type: Type.OBJECT,
    properties: {
        type: { type: Type.STRING, enum: [TestQuestionType.Grammar, TestQuestionType.Reading, TestQuestionType.Vocabulary, TestQuestionType.Writing] },
        question: { type: Type.STRING },
        passage: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        correctAnswer: { type: Type.STRING },
        explanation: { type: Type.STRING, description: "Explanation for why the correct answer is right." },
        points: { type: Type.INTEGER },
    },
    required: ["type", "question", "points"]
};

export const generateDailyTest = async (): Promise<TrialTest> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Generate a short daily English test for a learner. The test should be titled 'Daily English Challenge'. It must contain exactly 4 questions: 1 multiple-choice grammar (5 points), 1 multiple-choice vocabulary (5 points), 1 reading comprehension with a short passage and one multiple-choice question (5 points), and 1 writing prompt (10 points). Total score must be 25 points. For all multiple-choice questions, provide a brief explanation for the correct answer.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    questions: { type: Type.ARRAY, items: testQuestionSchema }
                },
                required: ["title", "questions"]
            }
        }
    });
    return JSON.parse(response.text) as TrialTest;
};

export const generateWeeklyTest = async (): Promise<TrialTest> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Generate a 'Weekly English Test'. It must contain exactly 8 questions: 2 multiple-choice grammar, 2 multiple-choice vocabulary, 2 reading comprehension questions with passages, and 2 writing prompts. Distribute 50 total points among the questions. For all multiple-choice questions, provide a brief explanation for the correct answer.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    questions: { type: Type.ARRAY, items: testQuestionSchema }
                },
                required: ["title", "questions"]
            }
        }
    });
    return JSON.parse(response.text) as TrialTest;
};

export const generateMonthlyTest = async (): Promise<TrialTest> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Generate a comprehensive 'Monthly English Assessment'. It must contain exactly 15 questions covering grammar, vocabulary, reading, and writing. Distribute 100 total points among the questions. For all multiple-choice questions, provide a brief explanation for the correct answer.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    questions: { type: Type.ARRAY, items: testQuestionSchema }
                },
                required: ["title", "questions"]
            }
        }
    });
    return JSON.parse(response.text) as TrialTest;
};


export const evaluateWritingForTest = async (prompt: string, answer: string): Promise<{ score: number, feedback: string }> => {
    const response = await ai.models.generateContent({
        model,
        contents: `An English learner was given the writing prompt: "${prompt}".\nTheir answer is: "${answer}".\nPlease evaluate this response, provide constructive feedback, and assign a score out of 10 points based on grammar, vocabulary, and relevance to the prompt.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    score: { type: Type.INTEGER, description: "Score out of 10." },
                    feedback: { type: Type.STRING, description: "Detailed feedback for the learner." },
                },
                required: ["score", "feedback"],
            }
        }
    });
    return JSON.parse(response.text);
};

export const getChatbotResponse = async (userInput: string, context: ActivityType): Promise<string> => {
    let prompt = `You are a friendly and helpful English learning assistant integrated into an app.
    The user is currently in the "${context.replace(/_/g, ' ')}" section of the app.
    Based on this context, answer the user's question.
    
    If the user's input seems to be a single word, especially in the Vocabulary context, treat it as a dictionary lookup. Provide:
    1.  A simple English meaning.
    2.  An example sentence.
    3.  A few synonyms.
    
    For all other questions, provide a clear, concise, and encouraging answer.
    
    User's question: "${userInput}"`;

    // A special case for the Main Menu context to avoid confusion.
    if (context === ActivityType.MainMenu) {
        prompt = `You are a friendly and helpful English learning assistant integrated into an app.
        The user is currently on the main menu.
        Answer the user's general question about learning English or about the app's features.
        
        User's question: "${userInput}"`;
    }

    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
};