"use client";

import { ChevronRight } from "lucide-react";

export function SourcesDrawer({ sources }: { sources?: any[] }) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-4 pt-3 border-t border-white/10">
      <p className="text-xs text-neutral-400 mb-2 font-medium">Sources:</p>
      <div className="flex flex-wrap gap-2">
        {sources.map((s, idx) => (
          <a key={idx} href={s.url || '#'} target="_blank" rel="noopener noreferrer" className="text-[10px] bg-white/5 hover:bg-white/10 transition-colors border border-white/10 px-2 py-1 rounded flex items-center gap-1 text-neutral-300">
            {s.title || 'Knowledge Base Article'}
            <ChevronRight size={10} />
          </a>
        ))}
      </div>
    </div>
  );
}
