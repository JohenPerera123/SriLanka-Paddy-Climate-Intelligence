import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Info, Loader2, Map as MapIcon, BarChart3, AlertTriangle } from 'lucide-react';
import { useChat } from '../hooks/useQueries';
import type { ChatMessage, ChatResponse, MapDirective } from '../api/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';

const AIAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<(ChatMessage & { structured_data?: any, map_directive?: MapDirective })[]>([
    {
      role: 'assistant',
      content: 'Hello! I am the PaddyClimate AI Assistant, powered by Gemini. You can ask me about historical yields, climate indices, district trends, and model insights. How can I help you today?'
    }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatMutation = useChat();
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, chatMutation.isPending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage: ChatMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');

    // Prepare API request history (filter out structured data components)
    const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));

    chatMutation.mutate({ messages: apiMessages }, {
      onSuccess: (data: ChatResponse) => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.reply,
          structured_data: data.structured_data,
          map_directive: data.map_directive
        }]);
      },
      onError: () => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Sorry, I am currently unavailable. Please check the backend connection or API key configuration.'
        }]);
      }
    });
  };

  const handleMapClick = (directive: MapDirective) => {
    // Navigate to map page with context (in a real app, we'd use global state/context)
    navigate('/map', { state: { focus: directive.district, metric: directive.metric } });
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col">
      <div className="mb-4">
        <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
        <p className="text-muted-foreground">Interactive intelligence powered by Gemini and XGBoost.</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-3 flex gap-2 items-center mb-4 text-sm">
        <Info size={16} className="shrink-0" />
        <p><strong>Note:</strong> The AI retrieves verified data using strict backend tools. It does not hallucinate statistics.</p>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'assistant' ? 'bg-primary/10 text-primary' : 'bg-slate-200 text-slate-600'}`}>
                {msg.role === 'assistant' ? <Bot size={18} /> : <div className="text-xs font-bold">U</div>}
              </div>
              <div className={`max-w-[85%] flex flex-col gap-3 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`rounded-2xl px-5 py-3 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-white">{msg.content}</p>
                </div>

                {/* Inline Chart */}
                {msg.structured_data && Array.isArray(msg.structured_data) && msg.structured_data.length > 0 && (
                  <div className="w-full bg-white dark:bg-slate-900 border border-border rounded-xl p-4 shadow-sm">
                    <h4 className="text-sm font-semibold mb-4 flex items-center gap-2">
                      <BarChart3 size={16} className="text-primary" />
                      Data Visualization
                    </h4>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={msg.structured_data} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                          <defs>
                            <linearGradient id="aiChartGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9}/>
                              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0.4}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis
                            dataKey={Object.keys(msg.structured_data[0])[0]}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12, fill: '#64748b' }}
                          />
                          <YAxis
                            width={60}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12, fill: '#64748b' }}
                            tickFormatter={(val) => typeof val === 'number' ? val.toLocaleString() : val}
                          />
                          <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                          <Bar
                            dataKey={Object.keys(msg.structured_data[0])[1]}
                            fill="url(#aiChartGradient)"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Map Directive */}
                {msg.map_directive && (
                  <button
                    onClick={() => handleMapClick(msg.map_directive!)}
                    className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-100 transition-colors shadow-sm"
                  >
                    <MapIcon size={16} />
                    View {msg.map_directive.district} on Map
                  </button>
                )}
              </div>
            </div>
          ))}

          {chatMutation.isPending && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-primary/10 text-primary">
                <Loader2 size={18} className="animate-spin" />
              </div>
              <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl px-5 py-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary/50 animate-pulse"></span>
                <span className="w-2 h-2 rounded-full bg-primary/50 animate-pulse delay-75"></span>
                <span className="w-2 h-2 rounded-full bg-primary/50 animate-pulse delay-150"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {chatMutation.isError && (
          <div className="px-4 py-2 bg-destructive/10 text-destructive text-sm flex items-center gap-2 border-t border-destructive/20">
            <AlertTriangle size={16} />
            Network error communicating with AI backend.
          </div>
        )}

        <div className="p-4 border-t border-border bg-slate-50 dark:bg-slate-900">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={chatMutation.isPending}
              placeholder="Ask about paddy yields, districts, or climate trends..."
              className="flex-1 rounded-full border border-input bg-background px-4 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={chatMutation.isPending || !input.trim()}
              className="bg-primary text-primary-foreground w-10 h-10 rounded-full flex justify-center items-center hover:bg-primary/90 transition-colors shrink-0 disabled:opacity-50"
            >
              <Send size={18} className="-ml-0.5" />
            </button>
          </form>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 hide-scrollbar">
            {["Compare Maha and Yala", "Show Ampara yield trend", "Highest yielding district?"].map((suggestion, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setInput(suggestion)}
                className="whitespace-nowrap text-xs bg-white dark:bg-slate-800 border border-border px-3 py-1.5 rounded-full hover:bg-slate-50 transition-colors text-muted-foreground"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
