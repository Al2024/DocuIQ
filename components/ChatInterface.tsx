
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Project } from '../types';
import { startDocumentChat } from '../services/geminiService';

interface ChatInterfaceProps {
  activeProject: Project | null;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ activeProject }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: "Hello. I am your specialized Document Controller. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));
      
      const context = activeProject 
        ? `Project: ${activeProject.name} (${activeProject.projectNumber})\nNaming Convention: ${activeProject.namingConvention}\nRules: ${activeProject.numberingConvention}`
        : undefined;

      const chat = startDocumentChat(history, context);
      const result = await chat.sendMessage({ message: input });
      
      const aiMessage: ChatMessage = {
        role: 'model',
        text: result.text || "I'm sorry, I couldn't process that request.",
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "Technical error. Please ensure your API key is valid.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[450px] glass-card scanline-effect rounded-2xl overflow-hidden shadow-xl shadow-black/20">
      <div className="bg-dark-900/70 border-b border-white/10 px-4 py-3 flex items-center justify-between backdrop-blur">
        <div className="flex items-center">
          <div className="w-2 h-2 bg-emerald-300 rounded-full mr-2 animate-pulse"></div>
          <h3 className="font-semibold text-slate-200 text-xs uppercase tracking-[0.25em]">Controller Chat</h3>
        </div>
        {activeProject && (
          <span className="text-[10px] font-bold text-brand-200 bg-brand-500/20 px-2 py-0.5 rounded uppercase tracking-[0.2em]">
            {activeProject.projectNumber} Context
          </span>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-dark-950/60">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
              msg.role === 'user' 
                ? 'bg-brand-600 text-white rounded-tr-none shadow-lg shadow-brand-900/20' 
                : 'bg-white/5 text-slate-200 rounded-tl-none border border-white/10'
            }`}>
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none px-4 py-3 flex space-x-1">
              <div className="w-1.5 h-1.5 bg-brand-300 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-brand-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-1.5 h-1.5 bg-brand-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSendMessage} className="p-3 bg-dark-900/70 border-t border-white/10 flex space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about numbering..."
          className="flex-1 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-dark-950/70 text-slate-200 placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 shadow-[0_0_18px_rgba(99,102,241,0.35)]"
        >
          Send
        </button>
      </form>
    </div>
  );
};
