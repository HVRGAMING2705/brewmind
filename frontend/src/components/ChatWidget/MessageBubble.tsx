"use client";

import { motion } from "framer-motion";
import { Message } from "@/hooks/useChatStream";
import { SourcesDrawer } from "./SourcesDrawer";
import { EscalationCard } from "./EscalationCard";
import { ConfidencePill } from "./ConfidencePill";
import { ReasoningSteps } from "./ReasoningSteps";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type MessageBubbleProps = {
  message: Message;
  previousQuestion: string;
  isEscalated: boolean;
  onEscalate: (messageId: string, question: string) => void;
};

export function MessageBubble({ message, previousQuestion, isEscalated, onEscalate }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}
    >
      <div 
        className={`
          p-5 rounded-3xl max-w-[85%] shadow-xl backdrop-blur-md
          ${isUser 
            ? 'bg-gradient-to-br from-[#8b5cf6] to-[#b5179e] text-white rounded-br-sm border border-white/20' 
            : 'bg-[#1a1c1e]/80 border border-white/10 text-[#e3e3e3] rounded-bl-sm'}
        `}
      >
        {!isUser && message.steps && message.steps.length > 0 && (
          <ReasoningSteps steps={message.steps} />
        )}

        <div className="prose prose-invert max-w-none whitespace-pre-wrap text-sm">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>
        
        {!isUser && (
          <ConfidencePill score={message.confidenceScore} />
        )}

        <SourcesDrawer sources={message.sources} />
      </div>

      {!isUser && message.requiresEscalation && (
        <EscalationCard 
          isEscalated={isEscalated}
          onEscalate={() => onEscalate(message.id, previousQuestion)}
        />
      )}
    </motion.div>
  );
}
