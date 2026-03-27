import { useState, useRef, useEffect } from "react";
import { useRoute } from "wouter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import { Menu, Send, Bot, User, Github, Sparkles } from "lucide-react";
import { 
  useListGeminiConversations, 
  useGetGeminiConversation 
} from "@workspace/api-client-react";

import { Sidebar } from "@/components/Sidebar";
import { GithubModal } from "@/components/GithubModal";
import { useChatStream } from "@/hooks/use-chat-stream";

export function ChatPage() {
  const [match, params] = useRoute("/c/:id");
  const activeId = match && params.id ? parseInt(params.id, 10) : null;
  const isIndex = useRoute("/")[0];

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isGithubModalOpen, setIsGithubModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Data Queries
  const { data: conversations = [] } = useListGeminiConversations();
  const { 
    data: activeConversation, 
    isLoading: isLoadingConversation 
  } = useGetGeminiConversation(activeId as number, { query: { enabled: !!activeId } });

  // Custom Stream Hook
  const { sendMessage, isStreaming, streamedText, optimisticUserMessage, error } = useChatStream(activeId);

  const messages = activeConversation?.messages || [];

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamedText, optimisticUserMessage]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!inputValue.trim() || isStreaming || !activeId) return;
    sendMessage(inputValue.trim());
    setInputValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden font-sans">
      <Sidebar 
        conversations={conversations}
        activeId={activeId}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onOpenGithub={() => setIsGithubModalOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 relative h-full">
        {/* Top Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-white/5 bg-slate-950/80 backdrop-blur-md z-10 relative">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-display font-bold">
              şm<span className="text-gradient">AI</span>
            </h1>
          </div>
          <button 
            onClick={() => setIsGithubModalOpen(true)}
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Github className="w-5 h-5" />
          </button>
        </header>

        {/* Desktop Header decoration / top right actions */}
        <div className="hidden md:flex absolute top-4 right-6 z-10">
          <button 
            onClick={() => setIsGithubModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900/50 hover:bg-slate-800 border border-white/5 rounded-full text-sm font-medium transition-all hover:scale-105 shadow-lg backdrop-blur-md text-slate-300 hover:text-white"
          >
            <Github className="w-4 h-4" />
            <span>GitHub Push</span>
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar relative w-full flex flex-col items-center">
          
          {(!activeId || isIndex) ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 w-full max-w-2xl text-center relative">
              <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-20">
                <img src={`${import.meta.env.BASE_URL}images/hero-bg.png`} alt="Background Glow" className="w-[200%] h-[200%] object-cover blur-[100px] mix-blend-screen" />
              </div>
              
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 w-24 h-24 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-3xl mb-8 flex items-center justify-center shadow-[0_0_60px_-10px_rgba(20,184,166,0.5)] border border-white/20"
              >
                <img src={`${import.meta.env.BASE_URL}images/logo-abstract.png`} alt="şmAI Logo" className="w-16 h-16 object-contain" />
              </motion.div>
              
              <motion.h2 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="text-4xl md:text-5xl font-display font-bold mb-4"
              >
                Welcome to <span className="text-gradient">şmAI</span>
              </motion.h2>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="text-slate-400 text-lg md:text-xl max-w-lg leading-relaxed mb-8"
              >
                Your premium AI assistant with specialized capabilities. Select a conversation from the sidebar or start a new one to begin.
              </motion.p>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <button
                  onClick={() => document.querySelector<HTMLButtonElement>('.bg-teal-500')?.click()}
                  className="px-8 py-4 bg-white hover:bg-slate-100 text-slate-950 font-bold rounded-2xl shadow-xl hover:scale-105 transition-transform duration-300 flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5 text-teal-600" />
                  Start Creating
                </button>
              </motion.div>
            </div>
          ) : isLoadingConversation ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4 text-teal-500">
                <Bot className="w-8 h-8 animate-pulse" />
                <span className="text-sm font-medium animate-pulse">Loading conversation...</span>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-3xl flex flex-col pt-8 pb-32 px-4 md:px-8 space-y-6">
              {messages.map((msg, idx) => (
                <MessageBubble key={msg.id || idx} message={msg} />
              ))}
              
              {/* Optimistic User Message */}
              {optimisticUserMessage && (
                <MessageBubble message={{ role: 'user', content: optimisticUserMessage, id: 'temp-user' }} />
              )}
              
              {/* Streaming Assistant Message */}
              {isStreaming && (
                <MessageBubble 
                  message={{ role: 'assistant', content: streamedText, id: 'temp-stream' }} 
                  isStreaming={true}
                />
              )}

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  {error}
                </div>
              )}

              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </div>

        {/* Input Area */}
        {activeId && !isIndex && (
          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent pointer-events-none">
            <div className="w-full max-w-3xl mx-auto relative pointer-events-auto">
              <div className="relative group">
                <textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={handleInput}
                  onKeyDown={handleKeyDown}
                  placeholder="Message şmAI..."
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl pl-5 pr-14 py-4 text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500/50 focus:ring-4 focus:ring-teal-500/10 transition-all duration-300 resize-none overflow-y-auto min-h-[60px] max-h-[200px] shadow-xl shadow-black/50"
                  rows={1}
                />
                <button
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isStreaming}
                  className="absolute right-3 bottom-3 p-2 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:hover:bg-teal-500 disabled:cursor-not-allowed group-focus-within:shadow-lg shadow-teal-500/25"
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </button>
              </div>
              <p className="text-center text-xs text-slate-500 mt-3 font-medium">
                şmAI can make mistakes. Consider verifying important information.
              </p>
            </div>
          </div>
        )}
      </div>

      <GithubModal isOpen={isGithubModalOpen} onClose={() => setIsGithubModalOpen(false)} />
    </div>
  );
}

// Sub-component for individual messages
function MessageBubble({ message, isStreaming = false }: { message: any, isStreaming?: boolean }) {
  const isUser = message.role === "user";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-4 w-full ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${isUser ? "bg-teal-600/20 text-teal-400" : "bg-gradient-to-br from-cyan-500 to-teal-500 text-white shadow-lg"}`}>
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
      </div>
      
      <div className={`flex flex-col max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
        <div 
          className={`px-5 py-4 rounded-2xl shadow-sm ${
            isUser 
              ? "bg-slate-800 text-slate-100 rounded-tr-sm border border-slate-700/50" 
              : "bg-transparent text-slate-200"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <div className="prose-shmai w-full">
              {message.content === "" && isStreaming ? (
                <div className="flex gap-1.5 items-center h-6">
                  <span className="w-2 h-2 rounded-full bg-teal-500/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-teal-500/50 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-teal-500/50 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              ) : (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content + (isStreaming ? " ▋" : "")}
                </ReactMarkdown>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
