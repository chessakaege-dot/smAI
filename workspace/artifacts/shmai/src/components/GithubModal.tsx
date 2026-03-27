import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Github, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { usePushToGithub } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

interface GithubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GithubModal({ isOpen, onClose }: GithubModalProps) {
  const [token, setToken] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [commitMessage, setCommitMessage] = useState("");
  const { toast } = useToast();

  const { mutate: pushToGithub, isPending, isSuccess } = usePushToGithub({
    mutation: {
      onSuccess: (data) => {
        toast({
          title: "Successfully Pushed to GitHub!",
          description: data.message,
          variant: "default",
          className: "bg-teal-950 border-teal-800 text-teal-50",
        });
        setTimeout(() => {
          onClose();
          // Reset form after close animation
          setTimeout(() => {
            setToken("");
            setRepoUrl("");
            setCommitMessage("");
          }, 300);
        }, 1500);
      },
      onError: (error: any) => {
        toast({
          title: "Push Failed",
          description: error.message || "Could not push to the repository.",
          variant: "destructive",
        });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !repoUrl) return;
    pushToGithub({ data: { token, repoUrl, commitMessage } });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="glass-panel w-full max-w-md rounded-2xl overflow-hidden pointer-events-auto flex flex-col"
            >
              <div className="p-6 border-b border-white/5 bg-gradient-to-r from-slate-900 to-slate-900/50 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-cyan-500" />
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-slate-800 rounded-xl text-white shadow-inner border border-white/10">
                    <Github className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-display font-semibold text-white">Push to GitHub</h2>
                    <p className="text-xs text-slate-400 font-medium">Export this project to a repository</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5 bg-slate-950/50">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300 ml-1">Personal Access Token</label>
                  <input
                    type="password"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    required
                    placeholder="ghp_xxxxxxxxxxxx"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all duration-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300 ml-1">Repository URL</label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    required
                    placeholder="https://github.com/username/repo"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all duration-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300 ml-1">Commit Message (Optional)</label>
                  <input
                    type="text"
                    value={commitMessage}
                    onChange={(e) => setCommitMessage(e.target.value)}
                    placeholder="Initial commit from şmAI"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all duration-200"
                  />
                </div>

                <div className="mt-2">
                  <button
                    type="submit"
                    disabled={isPending || isSuccess || !token || !repoUrl}
                    className="w-full group relative flex items-center justify-center gap-2 py-3.5 px-4 bg-white text-slate-950 font-semibold rounded-xl overflow-hidden hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-teal-400 to-cyan-400 opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
                    
                    {isPending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : isSuccess ? (
                      <CheckCircle2 className="w-5 h-5 text-teal-600" />
                    ) : (
                      <>
                        <span>Push Project Code</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
