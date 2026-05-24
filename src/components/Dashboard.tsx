import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";

interface DashboardProps {
  onBack: () => void;
}

export default function Dashboard({ onBack }: DashboardProps) {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  
  const messages = useQuery(api.messages.list) ?? [];
  const dbUser = useQuery(api.users.getMe);
  const clearChat = useMutation(api.messages.clear);
  const chatAction = useAction(api.openrouter.chat);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const userMessage = input.trim();
    setInput("");
    setIsSending(true);

    try {
      await chatAction({ message: userMessage });
    } catch (err) {
      console.error("Failed to send message to OpenRouter:", err);
      alert("Error: Failed to get response from AI. Please check that OPENROUTER_API_KEY is configured on your Convex Dashboard.");
    } finally {
      setIsSending(false);
    }
  };

  const handleClear = async () => {
    if (confirm("Are you sure you want to clear your conversation history?")) {
      try {
        await clearChat();
      } catch (err) {
        console.error("Failed to clear chat:", err);
      }
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-80 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-6 shrink-0 shadow-lg">
        <div className="flex flex-col gap-8">
          {/* Logo / Header */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-200 dark:shadow-none">
              FS
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
                Freesite AI
              </h1>
              <span className="text-[10px] text-slate-400 font-medium tracking-widest uppercase">
                Dashboard
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex flex-col gap-2">
            <button className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold text-sm transition-all border border-indigo-100/50 dark:border-indigo-900/30">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a.75.75 0 0 1-1.074-.765 5.99 5.99 0 0 1 1.523-3.078C4.317 15.555 4 13.849 4 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
              </svg>
              AI Assistant Chat
            </button>
            <button 
              onClick={onBack}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 font-medium text-sm transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
              </svg>
              Back to Home
            </button>
          </nav>
        </div>

        {/* User Info & Controls */}
        <div className="flex flex-col gap-4 border-t border-slate-100 dark:border-slate-800 pt-6">
          <button
            onClick={handleClear}
            disabled={messages.length === 0}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-red-200 dark:border-red-900/40 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 disabled:opacity-40 disabled:hover:bg-transparent font-medium text-xs transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.34 9m-4.72 0-.34-9m9.03-3.03.35 9a2.25 2.25 0 0 1-2.24 2.25H7.422a2.25 2.25 0 0 1-2.24-2.25l.35-9m18.106-0.375a3.37 3.37 0 0 0-3.36-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125h-2.25a1.125 1.125 0 0 1-1.125 1.125h-1.5a3.37 3.37 0 0 0-3.36 3.375M9 10h.008v.008H9V10Zm3 0h.008v.008H12V10Zm3 0h.008v.008H15V10Z" />
            </svg>
            Clear Conversation
          </button>

          {dbUser && (
            <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/60">
              {dbUser.pictureUrl ? (
                <img
                  src={dbUser.pictureUrl}
                  alt={dbUser.name ?? "User"}
                  className="w-10 h-10 rounded-full border border-indigo-400 object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
                  {dbUser.name ? dbUser.name[0].toUpperCase() : "U"}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="text-xs font-bold truncate">{dbUser.name ?? "Anonymous"}</h3>
                <span className="text-[9px] font-mono text-slate-400 truncate block">
                  Convex Connected
                </span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Chat Area */}
      <main className="flex-1 flex flex-col justify-between bg-slate-50 dark:bg-slate-950 relative">
        {/* Chat Header */}
        <header className="px-8 py-5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <div>
              <h2 className="font-bold text-sm">Gemini-2.5-Flash (OpenRouter)</h2>
              <p className="text-[10px] text-slate-400 font-medium">Synced Server-Side Action</p>
            </div>
          </div>
          
          <button 
            onClick={onBack}
            className="sm:hidden px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 rounded-lg font-semibold"
          >
            Exit
          </button>
        </header>

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          {messages.length === 0 && !isSending ? (
            <div className="h-full flex flex-col items-center justify-center max-w-md mx-auto text-center gap-4">
              <div className="h-16 w-16 rounded-3xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 text-3xl font-bold mb-2">
                🤖
              </div>
              <h3 className="font-bold text-lg">Chat with your AI Assistant</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Your messages and the AI's replies are securely processed via OpenRouter and fully saved in your Convex database. Ask anything to get started!
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                <button 
                  onClick={() => setInput("How many r's are in the word 'strawberry'?")}
                  className="text-xs bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-indigo-500 transition-all shadow-sm"
                >
                  "How many r's in 'strawberry'?"
                </button>
                <button 
                  onClick={() => setInput("Write a beautiful CSS glassmorphism button.")}
                  className="text-xs bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-indigo-500 transition-all shadow-sm"
                >
                  "Write a beautiful glassmorphism button."
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((msg) => (
                <div 
                  key={msg._id} 
                  className={`flex items-start gap-4 transition-all duration-300 ${
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <div className="shrink-0">
                    {msg.role === "user" ? (
                      dbUser?.pictureUrl ? (
                        <img src={dbUser.pictureUrl} className="w-8 h-8 rounded-full border border-indigo-400 shadow-sm" alt="User" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-indigo-500 text-white font-bold text-xs flex items-center justify-center">
                          {dbUser?.name ? dbUser.name[0].toUpperCase() : "U"}
                        </div>
                      )
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-md">
                        🤖
                      </div>
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div className={`flex flex-col max-w-[75%] gap-1.5 ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}>
                    <div 
                      className={`px-4.5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm border whitespace-pre-wrap ${
                        msg.role === "user" 
                          ? "bg-gradient-to-tr from-indigo-600 to-violet-600 border-indigo-500 text-white rounded-tr-none" 
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none"
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono px-1">
                      {new Date(msg._creationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isSending && (
                <div className="flex items-start gap-4 flex-row animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-md">
                    🤖
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-5 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="px-8 py-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-xl">
          <form onSubmit={handleSend} className="max-w-3xl mx-auto flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isSending}
              placeholder={isSending ? "AI is typing..." : "Type your message here..."}
              className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 focus:border-transparent transition-all disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="h-12 w-12 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white flex items-center justify-center shadow-md transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
              </svg>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
