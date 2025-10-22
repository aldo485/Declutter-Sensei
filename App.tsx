import React, { useState, useCallback } from 'react';
import { GoogleGenAI, type Chat, type Part } from '@google/genai';
import { Author, type ChatMessage } from './types';
import ImageUploader from './components/ImageUploader';
import ChatWindow from './components/ChatWindow';
import { fileToGenerativePart } from './utils/fileUtils';

const API_KEY = process.env.API_KEY as string;

const App: React.FC = () => {
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [chat, setChat] = useState<Chat | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendMessageWithChat = useCallback(async (chatInstance: Chat, message: string | Part[], author: Author = Author.USER) => {
    setIsLoading(true);
    setError(null);
    setChatHistory([{ author: Author.MODEL, text: '' }]);

    try {
      const result = await chatInstance.sendMessageStream({ message });
      let text = '';
      for await (const chunk of result) {
        text += chunk.text;
        setChatHistory(prev => [{...prev[0], text}]);
      }
    } catch (e) {
      const errorMsg = `Error: ${(e as Error).message}`;
      setError(errorMsg);
      setChatHistory([{ author: Author.MODEL, text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSendMessage = useCallback(async (message: string | Part[], author: Author = Author.USER) => {
    if (!chat) return;

    if (typeof message === 'string') {
        setChatHistory(prev => [...prev, { author: Author.USER, text: message }]);
    }
    
    setIsLoading(true);
    setError(null);
    
    setChatHistory(prev => [...prev, { author: Author.MODEL, text: '' }]);

    try {
      const result = await chat.sendMessageStream({ message });
      
      let text = '';
      for await (const chunk of result) {
        text += chunk.text;
        setChatHistory(prev => {
            const newHistory = [...prev];
            newHistory[newHistory.length - 1].text = text;
            return newHistory;
        });
      }

    } catch (e) {
      const errorMsg = `Error: ${(e as Error).message}`;
      setError(errorMsg);
      setChatHistory(prev => {
        const newHistory = [...prev];
        if (newHistory.length > 0 && newHistory[newHistory.length - 1].author === Author.MODEL) {
            newHistory[newHistory.length - 1].text = "Sorry, I encountered an error. Please try again.";
        } else {
            newHistory.push({ author: Author.MODEL, text: "Sorry, I encountered an error. Please try again." });
        }
        return newHistory;
      });
    } finally {
      setIsLoading(false);
    }
  }, [chat]);


  const handleImageSelect = useCallback(async (files: File[]) => {
    imageUrls.forEach(url => URL.revokeObjectURL(url));

    setImageFiles(files);
    setImageUrls(files.map(file => URL.createObjectURL(file)));
    setChatHistory([]);
    setError(null);

    try {
      const ai = new GoogleGenAI({apiKey: API_KEY});
      const newChat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: [],
      });
      setChat(newChat);

      const imageParts = await Promise.all(
        files.map(file => fileToGenerativePart(file))
      );

      const initialPrompt = {
        text: "Analyze these images of a room and provide detailed, actionable organization and decluttering suggestions. Present your ideas in a clear, easy-to-follow format using markdown for structure (like lists and bold text)."
      };
      
       if (newChat) {
          await handleSendMessageWithChat(newChat, [...imageParts, initialPrompt], Author.MODEL);
       }
      
    } catch (e) {
      setError(`Failed to initialize AI model: ${(e as Error).message}`);
    }
  }, [handleSendMessageWithChat, imageUrls]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-gray-900">
      <div className="w-full max-w-5xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-100">AI Room Organizer</h1>
          <p className="mt-2 text-lg text-slate-400">Get smart decluttering suggestions for your space.</p>
        </header>

        <main className="w-full">
          {imageFiles.length === 0 ? (
            <div className="bg-gray-800/50 rounded-2xl p-8 border border-gray-700">
                <ImageUploader onImageSelect={handleImageSelect} disabled={isLoading} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div className="w-full space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {imageUrls.map((url, index) => (
                    <div key={index} className="aspect-w-1 aspect-h-1">
                       <img src={url} alt={`Uploaded room ${index + 1}`} className="w-full h-full object-cover rounded-xl border border-gray-700"/>
                    </div>
                  ))}
                </div>
              </div>
              <div className="w-full h-[70vh] min-h-[500px]">
                <ChatWindow 
                  messages={chatHistory} 
                  onSendMessage={(msg) => handleSendMessage(msg)}
                  isLoading={isLoading} 
                />
              </div>
            </div>
          )}
           {error && <p className="text-center text-red-500 mt-4">{error}</p>}
        </main>
      </div>
    </div>
  );
};

export default App;