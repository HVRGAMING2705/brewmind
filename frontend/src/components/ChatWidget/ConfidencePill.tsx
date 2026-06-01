"use client";

export function ConfidencePill({ score }: { score?: number }) {
  if (score === undefined) return null;

  let color = "text-green-400 border-green-400/30 bg-green-950/30";
  let text = "High Confidence";

  if (score < 0.6) {
    color = "text-red-400 border-red-400/30 bg-red-950/30";
    text = "Low Confidence";
  } else if (score < 0.8) {
    color = "text-yellow-400 border-yellow-400/30 bg-yellow-950/30";
    text = "Medium Confidence";
  }

  return (
    <div className={`mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-medium ${color}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {text}
    </div>
  );
}
