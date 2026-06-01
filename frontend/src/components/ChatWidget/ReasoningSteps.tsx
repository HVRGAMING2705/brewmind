"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, ChevronDown } from "lucide-react";
import { useState } from "react";

export function ReasoningSteps({ steps }: { steps: string[] }) {
  const [isOpen, setIsOpen] = useState(true);

  if (!steps || steps.length === 0) return null;

  return (
    <div className="mb-4 text-sm text-neutral-300 bg-black/20 rounded-xl overflow-hidden border border-white/5">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          {/* Show a spinner if not yet reached "Evaluating answer confidence..." which is usually the last step */}
          {steps[steps.length - 1]?.includes("Evaluating") || steps.length >= 3 ? (
            <CheckCircle2 className="w-4 h-4 text-green-400" />
          ) : (
            <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
          )}
          <span className="font-medium">
            {steps[steps.length - 1]}
          </span>
        </div>
        <ChevronDown 
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3 pt-0 border-t border-white/5 space-y-2">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-2 text-neutral-400">
                  {idx === steps.length - 1 && (!step.includes("Evaluating") && steps.length < 3) ? (
                    <Loader2 className="w-3 h-3 animate-spin text-blue-400/70" />
                  ) : (
                    <CheckCircle2 className="w-3 h-3 text-green-400/70" />
                  )}
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
