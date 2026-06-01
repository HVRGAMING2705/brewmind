"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Ticket, CheckCircle2 } from "lucide-react";

type EscalationCardProps = {
  isEscalated: boolean;
  onEscalate: () => void;
};

export function EscalationCard({ isEscalated, onEscalate }: EscalationCardProps) {
  if (isEscalated) {
    return (
      <motion.div 
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        className="mt-2 text-xs text-green-400 flex items-center gap-1 ml-2"
      >
        <CheckCircle2 size={12} />
        Support ticket L2 raised successfully. An agent will email you shortly.
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mt-3 bg-red-950/40 border border-red-900/50 rounded-xl p-4 max-w-[85%] ml-2 w-full flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3 text-red-200">
        <AlertTriangle size={18} className="text-red-400 shrink-0" />
        <div className="text-sm">
          <p className="font-medium">Low Confidence Answer</p>
          <p className="text-red-300/70 text-xs mt-0.5">I might not have the complete answer. Would you like to raise a support ticket?</p>
        </div>
      </div>
      <button 
        onClick={onEscalate}
        className="shrink-0 bg-red-900/60 hover:bg-red-800 border border-red-700/50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(153,27,27,0.3)]"
      >
        <Ticket size={16} />
        Raise Ticket
      </button>
    </motion.div>
  );
}
