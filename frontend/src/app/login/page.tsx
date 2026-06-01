"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogIn, ArrowRight, Sparkles, KeyRound } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [isMagicLink, setIsMagicLink] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    if (isMagicLink) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg("Check your email for the magic link!");
        setEmail("");
      }
      setIsLoading(false);
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        setIsLoading(false);
      } else {
        router.push("/");
      }
    }
  };

  return (
    <div className="flex-1 h-screen flex items-center justify-center bg-[#131314] relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 -left-1/4 w-[800px] h-[800px] bg-[#8b5cf6]/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-1/4 w-[800px] h-[800px] bg-[#b5179e]/20 rounded-full blur-[150px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10 p-8 rounded-3xl bg-[#1a1c1e]/80 backdrop-blur-xl border border-white/10 shadow-2xl"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
            <span className="text-[#8b5cf6] font-bold text-3xl italic leading-none">b</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#8b5cf6] to-[#b5179e]">
            Welcome Back
          </h1>
          <p className="text-neutral-400 text-sm mt-2">Sign in to your BrewMind account</p>
        </div>

        <div className="flex bg-black/40 p-1 rounded-xl mb-6 border border-white/5">
          <button
            type="button"
            onClick={() => setIsMagicLink(false)}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${!isMagicLink ? 'bg-[#8b5cf6] text-white shadow-lg' : 'text-neutral-400 hover:text-white'}`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => setIsMagicLink(true)}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-1 ${isMagicLink ? 'bg-[#b5179e] text-white shadow-lg' : 'text-neutral-400 hover:text-white'}`}
          >
            <Sparkles size={14} /> Magic Link
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 text-sm text-center">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 text-sm text-center">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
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
          
          <AnimatePresence>
            {!isMagicLink && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider">Password</label>
                  <Link href="/forgot-password" className="text-xs text-[#8b5cf6] hover:text-[#b5179e] transition-colors font-medium">Forgot?</Link>
                </div>
                <input 
                  type="password" 
                  required={!isMagicLink}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#8b5cf6] transition-colors"
                  placeholder="••••••••"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full py-4 mt-6 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg disabled:opacity-50 ${isMagicLink ? 'bg-gradient-to-r from-[#b5179e] to-[#f72585]' : 'bg-gradient-to-r from-[#8b5cf6] to-[#b5179e]'}`}
          >
            {isLoading ? (
              <span className="animate-pulse">{isMagicLink ? 'Sending Link...' : 'Authenticating...'}</span>
            ) : (
              <>
                {isMagicLink ? <Sparkles size={20} /> : <LogIn size={20} />}
                {isMagicLink ? 'Send Magic Link' : 'Sign In'}
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-neutral-500 mt-8">
          Don&apos;t have an account? <Link href="/register" className="text-white hover:text-[#8b5cf6] transition-colors font-bold flex items-center justify-center gap-1 mt-1">Create an account <ArrowRight size={14}/></Link>
        </p>
      </motion.div>
    </div>
  );
}
