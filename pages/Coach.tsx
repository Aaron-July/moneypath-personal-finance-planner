import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../App';
import { Card, Button } from '../components/UI';
import { getFinancialAdvice } from '../services/geminiService';
import { Send, Bot, User, Loader2 } from 'lucide-react';

interface Message {
  id: number;
  role: 'user' | 'model';
  text: string;
}

const Coach: React.FC = () => {
  const { state } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'model', text: `Hi ${state.profile.name}! I'm MoneyPath AI. I've analyzed your ${state.transactions.length} transactions and ${state.goals.length} goals. Ask me anything about your budget or savings!` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Pass the last few messages for context + current user state
      const historyContext = messages.slice(-5).map(m => ({ role: m.role, text: m.text }));
      historyContext.push({ role: 'user', text: userMsg.text });

      const responseText = await getFinancialAdvice(historyContext, state);
      
      const aiMsg: Message = { id: Date.now() + 1, role: 'model', text: responseText };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      setMessages(prev => [...prev, { id: Date.now(), role: 'model', text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "How much can I spend this weekend?",
    "Am I on track for my savings goal?",
    "Suggest ways to cut my food budget.",
    "Analyze my spending habits."
  ];

  return (
    <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] flex flex-col">
      <Card className="flex-1 flex flex-col p-0 overflow-hidden bg-white">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 bg-indigo-50/50 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
             <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">Financial Coach</h2>
            <p className="text-xs text-slate-500">Powered by Gemini AI</p>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-slate-200' : 'bg-indigo-100'}`}>
                  {msg.role === 'user' ? <User className="w-4 h-4 text-slate-600" /> : <Bot className="w-4 h-4 text-indigo-600" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-slate-800 text-white rounded-tr-none' 
                    : 'bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
               <div className="flex gap-3 max-w-[80%]">
                 <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                    <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                 </div>
                 <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 rounded-tl-none text-slate-400 text-sm">
                   Thinking...
                 </div>
               </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-100 bg-white">
          {messages.length < 3 && (
            <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
              {suggestions.map(s => (
                <button 
                  key={s} 
                  onClick={() => setInput(s)}
                  className="whitespace-nowrap px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-medium hover:bg-indigo-100 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask for advice..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            <Button onClick={handleSend} disabled={!input.trim() || isLoading} className="rounded-xl px-4">
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Coach;
