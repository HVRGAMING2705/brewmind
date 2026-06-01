"use client";

import { motion } from "framer-motion";

export function TypingIndicator({ status }: { status: string }) {
  if (!status) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-2 text-neutral-400 text-sm italic bg-white/5 self-start px-4 py-2 rounded-full border border-white/5"
    >
      <span className="flex gap-1">
        <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.4 }}>.</motion.span>
        <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.4, delay: 0.2 }}>.</motion.span>
        <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.4, delay: 0.4 }}>.</motion.span>
      </span>
      {status}
    </motion.div>
  );
}
