import React, { useState, useRef, useEffect } from 'react';
import { Author, type ChatMessage } from '../types';
import PaperAirplaneIcon from './icons/PaperAirplaneIcon';
import BotIcon from './icons/BotIcon';
import UserIcon from './icons/UserIcon';
import MarkdownRenderer from './MarkdownRenderer';


interface ChatWindowProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700">
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-4 ${msg.author === Author.USER ? 'justify-end' : ''}`}>
            {msg.author === Author.MODEL && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                <BotIcon className="w-5 h-5" />
              </div>
            )}
            <div
              className={`max-w-md rounded-xl px-4 py-3 ${
                msg.author === Author.USER
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 text-slate-200'
              }`}
            >
              <MarkdownRenderer content={msg.text} />
              {isLoading && index === messages.length - 1 && msg.author === Author.MODEL && (
                 <div className="flex items-center justify-start mt-2">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse delay-75"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse delay-150 mx-1"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse delay-300"></div>
                 </div>
              )}
            </div>
             {msg.author === Author.USER && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-600 text-slate-200 flex items-center justify-center">
                <UserIcon className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t border-gray-700 p-4">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isLoading ? "AI is thinking..." : "Ask a follow-up question..."}
            disabled={isLoading}
            className="w-full pl-4 pr-12 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-shadow placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full text-indigo-400 hover:bg-gray-700 disabled:text-gray-600 disabled:hover:bg-transparent transition-colors"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;