"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Shield, CheckCircle2, AlertCircle, Clock, Search, MoreVertical } from "lucide-react";
import { motion } from "framer-motion";

interface Ticket {
  id: number;
  created_at: string;
  email: string;
  original_question: string;
  status: 'open' | 'auto_solved' | 'manual_solved';
}

interface Stats {
  total: number;
  open: number;
  auto_solved: number;
  manual_solved: number;
}

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!isLoading && !user?.isAdmin) {
      router.push("/");
    }
  }, [isLoading, user, router]);

  const fetchData = async () => {
    try {
      const apiUrl = "";
      const [ticketsRes, statsRes] = await Promise.all([
        fetch(`${apiUrl}/api/admin/tickets`),
        fetch(`${apiUrl}/api/admin/stats`)
      ]);
      
      if (ticketsRes.ok) setTickets(await ticketsRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (error) {
      console.error("Failed to fetch admin data", error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user?.isAdmin) {
      fetchData();
    }
  }, [user]);

  const handleMarkSolved = async (ticketId: number) => {
    try {
      const apiUrl = "";
      const res = await fetch(`${apiUrl}/api/admin/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'manual_solved' })
      });
      if (res.ok) {
        fetchData(); // Refresh data
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading || !user?.isAdmin) return <div className="p-8 text-white">Loading...</div>;

  return (
    <div className="flex-1 h-full overflow-y-auto bg-[#0e0f10] text-[#e3e3e3] p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <Shield className="text-red-500" size={32} />
              Super Admin CRM
            </h1>
            <p className="text-neutral-500 mt-2">Manage support tickets, escalations, and AI resolutions.</p>
          </div>
          <div className="bg-[#1a1c1e] border border-white/10 px-4 py-2 rounded-lg flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-bold text-white">System Active</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Total Tickets" value={stats?.total || 0} icon={<Search className="text-blue-500" />} />
          <StatCard title="Auto-Solved (AI)" value={stats?.auto_solved || 0} icon={<SparklesIcon className="text-purple-500" />} />
          <StatCard title="Manually Solved" value={stats?.manual_solved || 0} icon={<CheckCircle2 className="text-emerald-500" />} />
          <StatCard title="Open Escalations" value={stats?.open || 0} icon={<AlertCircle className="text-red-500" />} alert={!!stats?.open} />
        </div>

        {/* Tickets Table */}
        <div className="bg-[#1a1c1e] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Recent Tickets</h2>
            <button onClick={fetchData} className="text-sm text-neutral-400 hover:text-white transition-colors">Refresh</button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-xs uppercase tracking-wider text-neutral-500 font-bold border-b border-white/10">
                  <th className="px-6 py-4">ID / Date</th>
                  <th className="px-6 py-4">User Email</th>
                  <th className="px-6 py-4 w-1/3">Question / Context</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingData ? (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-neutral-500">Loading tickets...</td></tr>
                ) : tickets.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-neutral-500">No tickets found.</td></tr>
                ) : (
                  tickets.map(ticket => (
                    <tr key={ticket.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">#{ticket.id}</div>
                        <div className="text-xs text-neutral-500 mt-1">{new Date(ticket.created_at).toLocaleString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-neutral-300">{ticket.email || 'N/A'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-neutral-300 line-clamp-2" title={ticket.original_question}>{ticket.original_question || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        {ticket.status === 'open' ? (
                          <button 
                            onClick={() => handleMarkSolved(ticket.id)}
                            className="text-xs bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white px-3 py-1.5 rounded-lg font-bold transition-all"
                          >
                            Mark Solved
                          </button>
                        ) : (
                          <span className="text-xs text-neutral-600 font-medium">Resolved</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

function StatCard({ title, value, icon, alert }: { title: string, value: number, icon: React.ReactNode, alert?: boolean }) {
  return (
    <div className={`bg-[#1a1c1e] p-6 rounded-2xl border ${alert ? 'border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]' : 'border-white/10'} relative overflow-hidden`}>
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-white/5 rounded-xl">
          {icon}
        </div>
      </div>
      <div>
        <h3 className="text-4xl font-black text-white tracking-tighter">{value}</h3>
        <p className="text-sm font-semibold text-neutral-500 mt-1">{title}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'open') {
    return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-500 border border-red-500/20"><AlertCircle size={12} /> Escalated</span>;
  }
  if (status === 'auto_solved') {
    return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20"><SparklesIcon size={12} /> Auto-Solved</span>;
  }
  return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"><CheckCircle2 size={12} /> Manual Solved</span>;
}

function SparklesIcon({ className, size }: { className?: string, size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
    </svg>
  );
}
