import { GoogleGenAI, Type } from "@google/genai";
import { VocabularyWord, ListeningQuiz, ReadingPassage, GrammarLesson, TrialTest, TestQuestionType } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

export const generateVocabularyWord = async (): Promise<VocabularyWord> => {
  const response = await ai.models.generateContent({
    model,
    contents: "Generate one new English word for a language learner. Provide its English meaning, Hindi meaning, an example sentence, a synonym, and an antonym. Ensure the word is moderately common.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          englishMeaning: { type: Type.STRING },
          hindiMeaning: { type: Type.STRING },
          example: { type: Type.STRING },
          synonym: { type: Type.STRING },
          antonym: { type: Type.STRING },
        },
        required: ["word", "englishMeaning", "hindiMeaning", "example", "synonym", "antonym"],
      },
    },
  });

  const parsed = JSON.parse(response.text);
  return parsed as VocabularyWord;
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
        contents: "Generate 3 simple, point-based questions to ask an English learner to practice speaking. For example: '1. What is your name?'.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    questions: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "An array of 3 questions."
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

export const generateWritingPrompts = async (): Promise<string[]> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Generate 3 simple, point-based writing prompts for an English learner. Each prompt should ask them to write one sentence. For example: '1. Write one line about your favorite food.'.",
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
    return parsed.prompts;
};

export const evaluateWriting = async (prompts: string[], userAnswer: string): Promise<string> => {
    const prompt = `An English learner was given these writing prompts:\n${prompts.join('\n')}\n\nTheir written answer is:\n"${userAnswer}"\n\nPlease check for grammar and spelling mistakes. Provide corrections and praise them for their effort. Keep the tone friendly and supportive.`;
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
};

export const generateGrammarLesson = async (topic: string): Promise<GrammarLesson> => {
    const response = await ai.models.generateContent({
        model,
        contents: `Create a simple grammar lesson for an English learner on the topic: "${topic}". Explain it in simple words with one clear example. Then, create one practice question (either fill-in-the-blank or multiple-choice with 3 options). Provide the correct answer and an explanation for when the user gets it wrong.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    explanation: { type: Type.STRING, description: "Simple explanation of the grammar topic." },
                    question: { type: Type.STRING, description: "The practice question." },
                    questionType: { type: Type.STRING, description: "'fill-in-the-blank' or 'multiple-choice'." },
                    options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Array of 3 options if multiple-choice." },
                    correctAnswer: { type: Type.STRING },
                    explanationOnWrong: { type: Type.STRING, description: "Explanation to show if the user's answer is wrong." },
                },
                required: ["explanation", "question", "questionType", "correctAnswer", "explanationOnWrong"],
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

export const generateTrialTest = async (): Promise<TrialTest> => {
    const response = await ai.models.generateContent({
        model,
        contents: "Generate a short 1-day trial English test for a learner. The test should be titled '1-Day English Challenge'. It must contain exactly 4 questions: 1 multiple-choice grammar question (worth 5 points), 1 multiple-choice vocabulary question (worth 5 points), 1 reading comprehension question with a short passage and one multiple-choice question (worth 5 points), and 1 writing prompt (worth 10 points). The total score must be 25 points.",
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    questions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                type: { type: Type.STRING, enum: [TestQuestionType.Grammar, TestQuestionType.Reading, TestQuestionType.Vocabulary, TestQuestionType.Writing] },
                                question: { type: Type.STRING },
                                passage: { type: Type.STRING },
                                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                correctAnswer: { type: Type.STRING },
                                points: { type: Type.INTEGER },
                            },
                            required: ["type", "question", "points"]
                        }
                    }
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