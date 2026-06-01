"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LifeBuoy, ServerCrash, Clock, AlertCircle, CheckCircle2, ArrowRight, ExternalLink, Activity, PhoneCall, BookOpen, ShieldCheck, X } from "lucide-react";
import Link from "next/link";

interface Ticket {
  id: number;
  created_at: string;
  email: string;
  original_question: string;
  status: 'open' | 'auto_solved' | 'manual_solved';
}

interface KbArticle {
  title: string;
  url: string;
}

export default function SupportDashboard() {
  const [showAllTickets, setShowAllTickets] = useState(false);
  const [activeArticle, setActiveArticle] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [metrics, setMetrics] = useState({ status: "Connecting...", latency_s: "0s" });
  const [kbArticles, setKbArticles] = useState<KbArticle[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = "";
        const [tRes, mRes, kRes] = await Promise.all([
          fetch(`${apiUrl}/api/admin/tickets`),
          fetch(`${apiUrl}/api/admin/health-metrics`),
          fetch(`${apiUrl}/api/kb/articles`)
        ]);
        
        if (tRes.ok) setTickets(await tRes.json());
        if (mRes.ok) setMetrics(await mRes.json());
        if (kRes.ok) setKbArticles(await kRes.json());
      } catch (error) {
        console.error("Failed to fetch support data", error);
        setMetrics({ status: "Offline", latency_s: "0s" });
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000); // 10s real-time updates
    return () => clearInterval(interval);
  }, []);

  const openTickets = tickets.filter(t => t.status === 'open').slice(0, 5);
  return (
    <div className="flex-1 h-screen overflow-y-auto bg-[#131314] text-white p-8 md:p-12 relative">
      {/* Background Gradient Orbs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#8b5cf6]/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#b5179e]/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header section */}
        <div className="mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black tracking-tight mb-4"
          >
            Support <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8b5cf6] to-[#b5179e]">Dashboard</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-neutral-400 text-lg"
          >
            Monitor system health, manage escalations, and access premium BrewMind support.
          </motion.p>
        </div>

        {/* Top Metric Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-3xl bg-[#1a1c1e] border border-white/5 relative overflow-hidden group hover:border-[#8b5cf6]/50 transition-colors"
          >
            <div className="absolute top-0 right-0 p-6 text-[#8b5cf6] opacity-20 group-hover:opacity-100 transition-opacity">
              <Activity size={48} />
            </div>
            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-2">System Status</h3>
            <div className="flex items-end gap-3 mb-4">
              <span className="text-4xl font-black">{metrics.status === 'Healthy' ? '99.99' : '98.5'}<span className="text-2xl">%</span></span>
              <span className={`font-medium pb-2 flex items-center gap-1 ${metrics.status === 'Healthy' ? 'text-emerald-500' : 'text-amber-500'}`}>
                {metrics.status === 'Healthy' ? <ShieldCheck size={16}/> : <AlertCircle size={16}/>} {metrics.status}
              </span>
            </div>
            <p className="text-xs text-neutral-500">Live API Gateway Status</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-3xl bg-[#1a1c1e] border border-white/5 relative overflow-hidden group hover:border-[#b5179e]/50 transition-colors"
          >
            <div className="absolute top-0 right-0 p-6 text-[#b5179e] opacity-20 group-hover:opacity-100 transition-opacity">
              <Clock size={48} />
            </div>
            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-2">Avg Response Time</h3>
            <div className="flex items-end gap-3 mb-4">
              <span className="text-5xl font-black">{metrics.latency_s.replace('s', '')}<span className="text-2xl text-neutral-400">s</span></span>
            </div>
            <p className="text-xs text-neutral-500">Live Backend Database Latency</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="p-6 rounded-3xl bg-gradient-to-br from-[#8b5cf6] to-[#b5179e] border border-white/20 relative overflow-hidden flex flex-col justify-between"
          >
            <div>
              <h3 className="text-sm font-bold text-white/80 uppercase tracking-wider mb-2">L2 Support Team</h3>
              <p className="text-white text-lg font-medium leading-tight">Need immediate human assistance?</p>
            </div>
            <a href="mailto:support@brewcontent.com?subject=L2%20Escalation%20Call%20Request" className="w-full py-3 mt-6 bg-white text-black font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
              <PhoneCall size={18} />
              Schedule a Call
            </a>
          </motion.div>
        </div>

        {/* Bottom Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Active Tickets Table */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2 p-8 rounded-3xl bg-[#1a1c1e]/80 backdrop-blur-md border border-white/5"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <LifeBuoy className="text-[#8b5cf6]" /> Active Escalations
              </h2>
              <button 
                onClick={() => setShowAllTickets(true)}
                className="text-sm font-medium text-[#8b5cf6] hover:text-white transition-colors flex items-center gap-1"
              >
                View All <ArrowRight size={16} />
              </button>
            </div>

            <div className="space-y-4">
              {openTickets.map((ticket) => (
                <div key={ticket.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5 cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <div>
                      <h4 className="font-bold text-neutral-200 line-clamp-1 max-w-sm">{ticket.original_question || 'No description'}</h4>
                      <p className="text-xs text-neutral-500 mt-1">Ticket #{ticket.id} • {new Date(ticket.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-neutral-400 hidden md:block">Escalated</span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-400">
                      High Priority
                    </span>
                  </div>
                </div>
              ))}
              {openTickets.length === 0 && (
                <div className="p-8 text-center text-neutral-500 border border-white/5 rounded-2xl border-dashed">
                  No active escalations. System looks perfectly healthy.
                </div>
              )}
            </div>
          </motion.div>

          {/* Quick Links & Knowledge Base */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="p-8 rounded-3xl bg-[#1a1c1e]/80 backdrop-blur-md border border-white/5 flex flex-col"
          >
            <h2 className="text-xl font-bold flex items-center gap-2 mb-8">
              <BookOpen className="text-[#b5179e]" /> Knowledge Base
            </h2>
            
            <div className="flex flex-col gap-3 flex-1">
              {kbArticles.map((article, i) => (
                <a 
                  key={i} 
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-transparent hover:border-white/10 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <span className="text-sm font-medium text-neutral-300 group-hover:text-white">{article.title}</span>
                  <ExternalLink size={14} className="text-neutral-500 group-hover:text-white" />
                </a>
              ))}
              {kbArticles.length === 0 && (
                <div className="p-4 text-sm text-neutral-500 text-center">No KB articles indexed yet.</div>
              )}
            </div>
          </motion.div>

        </div>
      </div>

      {/* View All Tickets Modal */}
      <AnimatePresence>
        {showAllTickets && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAllTickets(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-[#1a1c1e] border border-white/10 rounded-2xl shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2"><LifeBuoy className="text-[#8b5cf6]" /> All Ticket History</h3>
                <button onClick={() => setShowAllTickets(false)} className="text-neutral-400 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
                {tickets.map((ticket) => (
                  <div key={ticket.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${
                        ticket.status === 'manual_solved' ? 'bg-emerald-500' : 
                        ticket.status === 'auto_solved' ? 'bg-[#b5179e]' : 'bg-red-500'
                      }`} />
                      <div>
                        <h4 className="font-bold text-neutral-200 line-clamp-1 max-w-sm">{ticket.original_question || 'No description'}</h4>
                        <p className="text-xs text-neutral-500 mt-1">Ticket #{ticket.id} • {new Date(ticket.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-neutral-400 capitalize">{ticket.status.replace("_", " ")}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* KB Article Modal */}
      <AnimatePresence>
        {activeArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveArticle(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl bg-[#1a1c1e] border border-white/10 rounded-2xl shadow-2xl p-8"
            >
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                <h3 className="text-2xl font-bold text-white flex items-center gap-3"><BookOpen className="text-[#b5179e]" /> {activeArticle}</h3>
                <button onClick={() => setActiveArticle(null)} className="text-neutral-400 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="prose prose-invert max-w-none text-neutral-300">
                <p className="lead text-lg mb-6 text-white/80">This is a mock knowledge base article for <strong>{activeArticle}</strong>.</p>
                <h4 className="text-white font-bold mb-3 mt-6">Overview</h4>
                <p className="mb-4 leading-relaxed">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
                <h4 className="text-white font-bold mb-3 mt-6">Resolution Steps</h4>
                <ul className="list-disc pl-5 space-y-2 mb-6">
                  <li>Navigate to the dashboard and open the settings panel.</li>
                  <li>Verify your API keys are correctly configured in the `.env` file.</li>
                  <li>Contact support if the issue persists after 24 hours.</li>
                </ul>
                <div className="p-4 bg-white/5 rounded-xl border border-white/10 mt-8">
                  <p className="text-sm text-neutral-400 m-0">Was this article helpful? <button className="text-[#8b5cf6] font-bold ml-2">Yes</button> / <button className="text-[#8b5cf6] font-bold">No</button></p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
