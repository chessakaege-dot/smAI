import { motion, AnimatePresence } from "framer-motion";
import { Plus, MessageSquare, Trash2, X, Github, Bot } from "lucide-react";
import { useLocation } from "wouter";
import { useCreateGeminiConversation, useDeleteGeminiConversation } from "@workspace/api-client-react";

interface SidebarProps {
  conversations: any[];
  activeId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenGithub: () => void;
}

export function Sidebar({ conversations, activeId, isOpen, onClose, onOpenGithub }: SidebarProps) {
  const [, setLocation] = useLocation();
  
  const { mutate: createChat, isPending: isCreating } = useCreateGeminiConversation({
    mutation: {
      onSuccess: (data) => {
        setLocation(`/c/${data.id}`);
        if (window.innerWidth < 768) onClose();
      }
    }
  });

  const { mutate: deleteChat } = useDeleteGeminiConversation({
    mutation: {
      onSuccess: (_, variables) => {
        if (activeId === variables.id) {
          setLocation("/");
        }
      }
    }
  });

  const handleNewChat = () => {
    createChat({ data: { title: "New Conversation" } });
  };

  const handleSelect = (id: number) => {
    setLocation(`/c/${id}`);
    if (window.innerWidth < 768) onClose();
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    deleteChat({ id });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full w-full bg-slate-950 border-r border-slate-800/60 z-30">
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-2 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl shadow-lg shadow-teal-500/20 text-white">
            <Bot className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white">
            şm<span className="text-gradient">AI</span>
          </h1>
        </div>
        
        <button 
          onClick={onClose}
          className="md:hidden p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors relative z-10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="p-4 space-y-3">
        <button
          onClick={handleNewChat}
          disabled={isCreating}
          className="w-full flex items-center gap-3 px-4 py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-teal-500/20 active:scale-95 disabled:opacity-70 disabled:scale-100"
        >
          <Plus className="w-5 h-5" />
          <span>New Chat</span>
        </button>

        <button
          onClick={onOpenGithub}
          className="w-full flex items-center gap-3 px-4 py-3 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-200 font-medium rounded-xl transition-all duration-200 active:scale-95 group"
        >
          <Github className="w-5 h-5 group-hover:text-white transition-colors" />
          <span>Push to GitHub</span>
        </button>
      </div>

      <div className="px-5 py-2">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Recent Conversations</h3>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 pb-4 space-y-1">
        {conversations?.length === 0 ? (
          <div className="p-4 text-center mt-4">
            <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-700">
              <MessageSquare className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-500">No conversations yet</p>
          </div>
        ) : (
          conversations?.map((conv) => (
            <button
              key={conv.id}
              onClick={() => handleSelect(conv.id)}
              className={`w-full group flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${
                activeId === conv.id 
                  ? "bg-slate-800/80 border border-white/5 shadow-sm text-white" 
                  : "text-slate-400 hover:bg-slate-900/80 hover:text-slate-200 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <MessageSquare className={`w-4 h-4 shrink-0 ${activeId === conv.id ? "text-teal-400" : "text-slate-500 group-hover:text-slate-400"}`} />
                <span className="truncate text-sm font-medium text-left">
                  {conv.title || "New Conversation"}
                </span>
              </div>
              <div
                onClick={(e) => handleDelete(e, conv.id)}
                className={`p-1.5 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors shrink-0 ${
                  activeId === conv.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                <Trash2 className="w-4 h-4" />
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="md:hidden fixed inset-0 z-20 bg-black/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <motion.div
        className="fixed md:static inset-y-0 left-0 z-30 w-[280px] lg:w-[320px] shrink-0"
        initial={false}
        animate={{ x: isOpen ? 0 : "-100%" }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
        style={{ transform: "translateX(0)" }} // Ensure it works beautifully on desktop without manual animate states overridden
      >
        <div className="h-full hidden md:block">
          {sidebarContent}
        </div>
      </motion.div>
      
      {/* Mobile exact slide implementation */}
      <div className={`md:hidden fixed inset-y-0 left-0 z-30 w-[280px] transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {sidebarContent}
      </div>
    </>
  );
}
