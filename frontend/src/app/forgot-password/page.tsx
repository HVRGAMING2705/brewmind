"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setIsLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setIsSent(true);
    }
  };

  return (
    <div className="flex-1 h-screen flex items-center justify-center bg-[#131314] relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-[#8b5cf6]/20 rounded-full blur-[150px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10 p-8 rounded-3xl bg-[#1a1c1e]/80 backdrop-blur-xl border border-white/10 shadow-2xl"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
            <span className="text-[#8b5cf6] font-bold text-3xl italic leading-none">b</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Reset Password
          </h1>
          <p className="text-neutral-400 text-sm mt-2 text-center">
            Enter your email address and we&apos;ll send you a link to reset your password.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-sm text-center">
            {errorMsg}
          </div>
        )}

        {isSent ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4 py-8"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-xl font-bold text-white">Email Sent!</h3>
            <p className="text-neutral-400 text-center text-sm">
              We&apos;ve sent a password reset link to <span className="text-white font-medium">{email}</span>. Please check your inbox.
            </p>
          </motion.div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">Email Address</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#8b5cf6] transition-colors"
                placeholder="you@company.com"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full py-4 mt-6 bg-white text-black font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg disabled:opacity-50"
            >
              {isLoading ? (
                <span className="animate-pulse">Sending Reset Link...</span>
              ) : (
                <>
                  <Send size={20} />
                  Send Reset Link
                </>
              )}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-neutral-500 mt-8">
          <Link href="/login" className="text-white hover:text-[#8b5cf6] transition-colors font-bold flex items-center justify-center gap-1 mt-1"><ArrowLeft size={14}/> Back to Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
