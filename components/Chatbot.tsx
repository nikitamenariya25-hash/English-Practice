import React, { useState, useRef, useEffect } from 'react';
import { ActivityType } from '../types';
import { getChatbotResponse } from '../services/geminiService';
import { ChatIcon } from './Icons';

interface ChatbotProps {
  activity: ActivityType;
}

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

const Chatbot: React.FC<ChatbotProps> = ({ activity }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen && messages.length === 0) {
      setMessages([{ sender: 'bot', text: "Hello! How can I help you with your English practice today?" }]);
    }
  };

  const handleSend = async () => {
    if (!userInput.trim()) return;

    const newMessages: Message[] = [...messages, { sender: 'user', text: userInput }];
    setMessages(newMessages);
    const question = userInput;
    setUserInput('');
    setIsLoading(true);

    try {
      const botResponse = await getChatbotResponse(question, activity);
      setMessages([...newMessages, { sender: 'bot', text: botResponse }]);
    } catch (error) {
      console.error("Chatbot error:", error);
      setMessages([...newMessages, { sender: 'bot', text: "Sorry, I'm having trouble connecting. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center transform hover:scale-110 transition-transform z-40"
        aria-label="Open chat"
      >
        <ChatIcon className="w-8 h-8" />
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-full max-w-sm h-full max-h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 animate-fade-in-up">
          <header className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-2xl flex justify-between items-center">
            <h3 className="font-bold text-lg">AI Assistant</h3>
            <button onClick={toggleChat} className="font-bold text-2xl leading-none">&times;</button>
          </header>

          <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
            <div className="space-y-4">
              {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-xs px-4 py-2 rounded-2xl bg-gray-200 text-gray-800">
                    <div className="flex items-center gap-2">
                       <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-75"></span>
                       <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-150"></span>
                       <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-300"></span>
                    </div>
                  </div>
                </div>
              )}
               <div ref={messagesEndRef} />
            </div>
          </div>

          <footer className="p-4 border-t bg-white rounded-b-2xl">
            <div className="flex gap-2">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSend()}
                placeholder="Ask me anything..."
                className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
              <button onClick={handleSend} disabled={isLoading || !userInput.trim()} className="bg-blue-500 text-white px-5 py-2 rounded-full font-semibold hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed">
                Send
              </button>
            </div>
          </footer>
        </div>
      )}
       <style>
          {`
             @keyframes animate-fade-in-up {
                0% { opacity: 0; transform: translateY(20px); }
                100% { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in-up {
                animation: animate-fade-in-up 0.3s ease-out forwards;
            }
          `}
        </style>
    </>
  );
};

export default Chatbot;
