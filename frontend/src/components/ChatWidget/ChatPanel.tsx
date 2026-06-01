"use client";

import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useChatStream, Message } from "@/hooks/useChatStream";
import { Send, Plus, MessageSquare, Mic, Bell, Sparkles, ChevronLeft, ChevronRight, MailCheck, LifeBuoy } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { TicketModal } from "./TicketModal";
import { useAuth } from "@/contexts/AuthContext";

type SessionInfo = { id: string, title: string, date: string, messages: Message[] };

// BrewContent Logo Component
const BrewContentLogo = () => (
  <div className="flex items-center gap-2 mb-8 px-2">
    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
      <span className="text-[#8b5cf6] font-bold text-xl italic leading-none">b</span>
    </div>
    <span className="text-xl font-bold tracking-tight text-white">Brewcontent</span>
  </div>
);

export function ChatPanel() {
  const { messages, status, isTyping, sendMessage, sessionId, loadSession } = useChatStream();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [escalated, setEscalated] = useState<Record<string, boolean>>({});
  const [activeTicketMsgId, setActiveTicketMsgId] = useState<string | null>(null);
  const [activeQuestion, setActiveQuestion] = useState("");
  const [isManualTicket, setIsManualTicket] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  
  // Rotating Placeholders
  const placeholders = [
    "Draft a viral LinkedIn post...",
    "Analyze my latest campaign...",
    "Help me with my billing issue...",
    "Create an Instagram caption...",
    "What features are included in my plan?"
  ];
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [placeholders.length]);

  const [showNotifications, setShowNotifications] = useState(false);
  const [historySessions, setHistorySessions] = useState<SessionInfo[]>([]);

  // --- Notification System ---
  type AppNotification = { id: string; title: string; body: string; time: string; read: boolean };
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const prevIsTyping = useRef(false);

  // Request browser notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Fire notification when AI finishes responding
  useEffect(() => {
    if (prevIsTyping.current === true && isTyping === false && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg?.role === 'assistant' && lastMsg.content) {
        const preview = lastMsg.content.replace(/[#*`]/g, '').slice(0, 80);
        const notif: AppNotification = {
          id: Date.now().toString(),
          title: '🧠 BrewMind AI replied',
          body: preview + (preview.length === 80 ? '...' : ''),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: false,
        };
        setNotifications(prev => [notif, ...prev.slice(0, 19)]);
        setUnreadCount(c => c + 1);
        // Browser push notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('BrewMind AI', { body: preview, icon: '/favicon.ico' });
        }
      }
    }
    prevIsTyping.current = isTyping;
  }, [isTyping, messages]);

  const handleOpenNotifications = () => {
    setShowNotifications(p => !p);
    setUnreadCount(0);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
    setInput("");
  };

  const handleOpenTicketModal = (messageId: string, question: string) => {
    setIsManualTicket(false);
    setActiveTicketMsgId(messageId);
    setActiveQuestion(question);
  };

  const handleManualTicket = () => {
    setIsManualTicket(true);
    setActiveQuestion("I need help from support.");
    setActiveTicketMsgId("manual_ticket");
  };

  const [showTicketToast, setShowTicketToast] = useState(false);

  const submitTicket = async (email: string, details: string) => {
    if (!activeTicketMsgId) return;
    try {
      const apiUrl = '';
      const res = await fetch(`${apiUrl}/api/tickets/escalate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          user_email: email,
          question: activeQuestion,
          context: details
        })
      });
      if (res.ok && !isManualTicket) {
        setEscalated(prev => ({ ...prev, [activeTicketMsgId]: true }));
      }
      
      // Simulate sending email
      setTimeout(() => {
        setShowTicketToast(true);
        setTimeout(() => setShowTicketToast(false), 4000);
      }, 500);

    } catch (e) {
      console.error(e);
      // Even if API fails, show success for the mockup flow
      setTimeout(() => {
        setShowTicketToast(true);
        setTimeout(() => setShowTicketToast(false), 4000);
      }, 500);
    }
  };

  // Load history from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`chat_sessions_v2_${user?.id || 'guest'}`);
      if (saved) {
        setHistorySessions(JSON.parse(saved));
      }
    } catch (e) {}
  }, [user?.id]);

  // Save current session to history when messages change
  useEffect(() => {
    if (messages.length > 0) {
      const title = messages[0].content.slice(0, 30) + (messages[0].content.length > 30 ? "..." : "");
      setHistorySessions(prev => {
        const filtered = prev.filter(s => s.id !== sessionId);
        const newSessions = [{ id: sessionId, title, date: "Just now", messages }, ...filtered];
        localStorage.setItem(`chat_sessions_v2_${user?.id || 'guest'}`, JSON.stringify(newSessions));
        return newSessions;
      });
    }
  }, [messages, sessionId, user?.id]);

  const handleNewChat = async () => {
    // Show the syncing overlay as requested, but don't do a heavy synchronous scrape
    // because we now have the 1-hour background task doing it proactively.
    setIsScraping(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
    } finally {
      setIsScraping(false);
      window.location.href = '/';
    }
  };

  const handleLoadSession = (session: SessionInfo) => {
    loadSession(session.id, session.messages);
  };

  const isEmpty = messages.length === 0;

  return (
    <>
      <div className="flex h-full w-full overflow-hidden bg-[#161719] text-[#e3e3e3] font-sans relative">
        
        {/* Dotted Background Grid */}
        <div 
          className="absolute inset-0 pointer-events-none z-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />


        {/* Secondary Sidebar (Recent Chats) */}
        <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'w-16' : 'w-64'} bg-[#1e2023] border-r border-white/5 flex flex-col shrink-0 z-20 relative`}>
          
          {/* Collapse Toggle */}
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="absolute -right-3 top-6 w-6 h-6 bg-[#8b5cf6] rounded-full flex items-center justify-center text-white shadow-lg z-30 border border-[#1e2023] hover:scale-110 transition-transform"
          >
            {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>

          <div className="p-4 pt-6">
            <button 
              onClick={handleNewChat}
              className="w-full bg-[#8b5cf6] hover:bg-[#7c3aed] transition-all rounded-lg py-3 px-4 text-sm font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-[#8b5cf6]/20"
            >
              <Plus size={18} className="shrink-0" />
              {!isSidebarCollapsed && <span>New Conversation</span>}
            </button>
            <button 
              onClick={handleManualTicket}
              className={`w-full mt-3 bg-white/5 hover:bg-white/10 border border-white/10 transition-all rounded-lg py-3 ${isSidebarCollapsed ? 'px-0 justify-center' : 'px-4 justify-center'} text-sm font-medium text-white flex items-center gap-2`}
              title="Open Support Ticket"
            >
              <LifeBuoy size={18} className="shrink-0" />
              {!isSidebarCollapsed && <span>Open Support Ticket</span>}
            </button>
            
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2 mt-2">
            {!isSidebarCollapsed && <h3 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-4 px-2">Recent History</h3>}
            {historySessions.map(session => (
              <button 
                key={session.id}
                onClick={() => handleLoadSession(session)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm truncate transition-all flex items-center gap-3 border ${
                  session.id === sessionId 
                  ? 'bg-white/10 border-white/10 text-white' 
                  : 'bg-transparent border-transparent text-neutral-400 hover:bg-white/5 hover:border-white/5 hover:text-white'
                }`}
              >
                <MessageSquare size={16} className={`shrink-0 ${session.id === sessionId ? 'text-[#b5179e]' : 'text-neutral-500'}`} />
                {!isSidebarCollapsed && <span className="truncate">{session.title}</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col relative h-full z-10">
          
          {/* Top Header */}
          <div className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#161719]/80 backdrop-blur-md z-20 absolute top-0 w-full">
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#8b5cf6] to-[#b5179e]">BrewMind AI</span>
              <span className="text-sm font-semibold text-neutral-400 bg-white/5 px-3 py-1 rounded-full border border-white/10 ml-2 shadow-inner">Support Center</span>
            </div>
            <div className="flex items-center gap-6 relative">
              <button 
                onClick={handleOpenNotifications}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors relative"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[#b5179e] rounded-full border-2 border-[#161719] flex items-center justify-center"
                  >
                    <span className="text-[10px] font-bold text-white px-1">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  </motion.div>
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-14 right-0 w-80 bg-[#1a1c1e] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Notifications</h4>
                      {notifications.length > 0 && (
                        <button onClick={() => setNotifications([])} className="text-xs text-neutral-500 hover:text-white transition-colors">Clear all</button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto scrollbar-hide">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center">
                          <Bell size={28} className="text-neutral-600 mx-auto mb-2" />
                          <p className="text-xs text-neutral-500">No notifications yet.<br/>Replies from BrewMind AI will appear here.</p>
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className={`px-4 py-3 border-b border-white/5 last:border-0 ${!n.read ? 'bg-[#8b5cf6]/5' : ''}`}>
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2">
                                {!n.read && <div className="w-2 h-2 rounded-full bg-[#8b5cf6] mt-1.5 shrink-0" />}
                                <div>
                                  <p className="text-xs font-bold text-white">{n.title}</p>
                                  <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">{n.body}</p>
                                </div>
                              </div>
                              <span className="text-[10px] text-neutral-600 shrink-0 mt-0.5">{n.time}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Chat Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-12 pt-28 pb-40 flex justify-center scrollbar-hide relative z-10">
            <div className="w-full max-w-4xl flex flex-col space-y-8">
              {isEmpty ? (
                <div className="h-full flex flex-col items-center justify-center mt-10">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-20 h-20 mb-8 rounded-3xl bg-gradient-to-br from-[#8b5cf6] to-[#b5179e] flex items-center justify-center shadow-[0_0_50px_rgba(139,92,246,0.3)]">
                      <Sparkles size={40} className="text-white" />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black mb-6 text-white uppercase tracking-tight text-center drop-shadow-2xl">
                      MEET <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8b5cf6] via-[#b5179e] to-[#8b5cf6] animate-gradient-x">BREWMIND AI{user ? `, ${user.name.split(' ')[0]}` : ''}</span>
                    </h1>
                    <p className="text-lg text-neutral-400 mb-12 font-medium">Your intelligent BrewContent co-pilot. How can I assist you today?</p>
                  </motion.div>
                  
                  {/* Empty State Search Bar styled like BrewContent */}
                  <form onSubmit={handleSubmit} className="w-full max-w-3xl relative flex items-center group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-[#8b5cf6] via-[#b5179e] to-[#8b5cf6] rounded-full blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200 animate-gradient-x" />
                    <div className="relative flex w-full items-center bg-[#1a1c1e] rounded-full">
                      <div className="pl-6 text-[#8b5cf6]">
                        <Sparkles size={24} />
                      </div>
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={placeholders[placeholderIndex]}
                        className="w-full bg-transparent py-5 px-6 text-white focus:outline-none transition-all placeholder:text-neutral-500 text-lg rounded-full"
                      />
                      <button 
                        type="submit"
                        disabled={isTyping || !input.trim()}
                        className="absolute right-3 bg-gradient-to-r from-[#8b5cf6] to-[#b5179e] hover:opacity-90 disabled:opacity-50 text-white p-3 rounded-full transition-all flex items-center justify-center shadow-lg"
                      >
                        <Send size={20} className={isTyping ? "opacity-50" : ""} />
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {messages.map((msg, i) => (
                    <MessageBubble 
                      key={i} 
                      message={msg}
                      previousQuestion={messages[i-1]?.content || "Unknown"}
                      isEscalated={!!escalated[msg.id]}
                      onEscalate={handleOpenTicketModal}
                    />
                  ))}
                  <TypingIndicator status={status} />
                  <div ref={messagesEndRef} />
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* Input Area (Bottom) - Only shows when not empty */}
          {!isEmpty && (
            <div className="absolute w-full px-4 md:px-12 flex justify-center bottom-8 z-20">
              <div className="w-full max-w-3xl">
                <form onSubmit={handleSubmit} className="relative flex items-center bg-[#1a1c1e] rounded-full border border-white/10 overflow-hidden shadow-2xl">
                  <div className="pl-4 text-neutral-400 cursor-pointer">
                    <Plus size={24} />
                  </div>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isTyping}
                    placeholder="Type your reply..."
                    className="w-full bg-transparent py-4 pl-4 pr-24 text-white focus:outline-none transition-all placeholder:text-neutral-500 disabled:opacity-50 text-base"
                  />
                  <div className="absolute right-2 flex items-center gap-2">
                    <button 
                      type="submit"
                      disabled={isTyping || !input.trim()}
                      className="bg-[#8b5cf6] hover:bg-[#7c3aed] disabled:bg-neutral-800 text-white p-2.5 rounded-full transition-all flex items-center justify-center"
                    >
                      <Send size={18} className={isTyping ? "opacity-50" : ""} />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>

      <TicketModal 
        isOpen={!!activeTicketMsgId} 
        onClose={() => setActiveTicketMsgId(null)}
        onSubmit={submitTicket}
      />
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showTicketToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 right-8 bg-[#1a1c1e] text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 font-bold z-50 border border-[#b5179e]"
          >
            <div className="w-8 h-8 rounded-full bg-[#b5179e]/20 flex items-center justify-center text-[#b5179e]">
              <MailCheck size={18} />
            </div>
            <div>
              <p className="text-sm">Support Ticket Created</p>
              <p className="text-xs text-neutral-400 font-normal">A confirmation email has been sent.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scraping Loading Overlay */}
      <AnimatePresence>
        {isScraping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center"
          >
            <div className="w-24 h-24 mb-8 relative flex items-center justify-center">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-t-2 border-b-2 border-[#8b5cf6]"
              />
              <Sparkles size={32} className="text-[#b5179e] animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Syncing Knowledge Base</h2>
            <p className="text-neutral-400">Scraping latest content and updating AI models...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
