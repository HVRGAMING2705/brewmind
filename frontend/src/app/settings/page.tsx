"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Settings, Save, ShieldAlert, CheckCircle2, Phone, Link as LinkIcon, QrCode, Lock, Unlink, LogIn } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";

export default function SettingsPage() {
  const { user } = useAuth();
  
  // Profile State
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  // Phone State
  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [isPhoneLoading, setIsPhoneLoading] = useState(false);
  const [showPhoneOtp, setShowPhoneOtp] = useState(false);
  const [phoneMsg, setPhoneMsg] = useState({ type: "", text: "" });

  // OAuth State
  const [identities, setIdentities] = useState<any[]>([]);
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);
  const [oauthMsg, setOauthMsg] = useState({ type: "", text: "" });

  // MFA State
  const [isMfaEnabled, setIsMfaEnabled] = useState(false);
  const [mfaQrCode, setMfaQrCode] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaVerifyCode, setMfaVerifyCode] = useState("");
  const [isMfaLoading, setIsMfaLoading] = useState(false);
  const [mfaMsg, setMfaMsg] = useState({ type: "", text: "" });

  // Load Initial Data
  useEffect(() => {
    const loadData = async () => {
      // Load Identities
      const { data } = await supabase.auth.getUserIdentities();
      const identities = data?.identities;
      if (identities) setIdentities(identities);

      // Load Phone
      const { data: { user: sbUser } } = await supabase.auth.getUser();
      if (sbUser?.phone) setPhone(sbUser.phone);

      // Load MFA Status
      const { data: mfaData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      setIsMfaEnabled(mfaData?.currentLevel === 'aal2' || mfaData?.nextLevel === 'aal2');
    };
    loadData();
  }, []);

  // --- Profile Handlers ---
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProfileLoading(true);
    setProfileMsg({ type: "", text: "" });

    const updates: any = {};
    const metadataUpdates: any = {};
    
    if (newEmail) updates.email = newEmail;
    if (newPassword) updates.password = newPassword;
    if (newName) metadataUpdates.full_name = newName;
    if (newAvatar) metadataUpdates.avatar_url = newAvatar;

    if (Object.keys(metadataUpdates).length > 0) updates.data = metadataUpdates;

    if (Object.keys(updates).length === 0) {
      setProfileMsg({ type: "error", text: "Please enter data to update." });
      setIsProfileLoading(false);
      return;
    }

    const { error } = await supabase.auth.updateUser(updates);

    if (error) {
      setProfileMsg({ type: "error", text: error.message });
    } else {
      setProfileMsg({ 
        type: "success", 
        text: newEmail ? "Check your old and new email addresses to confirm." : "Profile updated successfully! Refresh to see changes globally." 
      });
      setNewPassword(""); setNewEmail(""); setNewName(""); setNewAvatar("");
    }
    setIsProfileLoading(false);
  };

  // --- Phone Handlers ---
  const handlePhoneUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPhoneLoading(true);
    setPhoneMsg({ type: "", text: "" });

    const { error } = await supabase.auth.updateUser({ phone });

    if (error) {
      setPhoneMsg({ type: "error", text: error.message });
    } else {
      setShowPhoneOtp(true);
      setPhoneMsg({ type: "success", text: "SMS sent! Please enter the 6-digit code." });
    }
    setIsPhoneLoading(false);
  };

  const handlePhoneVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPhoneLoading(true);
    setPhoneMsg({ type: "", text: "" });

    const { error } = await supabase.auth.verifyOtp({ type: 'phone_change', phone, token: phoneOtp });

    if (error) {
      setPhoneMsg({ type: "error", text: error.message });
    } else {
      setShowPhoneOtp(false);
      setPhoneMsg({ type: "success", text: "Phone number verified and updated successfully!" });
      setPhoneOtp("");
    }
    setIsPhoneLoading(false);
  };

  // --- OAuth Handlers ---
  const handleLinkIdentity = async (provider: any) => {
    setIsOAuthLoading(true);
    setOauthMsg({ type: "", text: "" });
    const { error } = await supabase.auth.linkIdentity({ provider });
    if (error) setOauthMsg({ type: "error", text: error.message });
    setIsOAuthLoading(false);
  };

  const handleUnlinkIdentity = async (identity: any) => {
    setIsOAuthLoading(true);
    setOauthMsg({ type: "", text: "" });
    const { error } = await supabase.auth.unlinkIdentity(identity);
    if (error) {
      setOauthMsg({ type: "error", text: error.message });
    } else {
      setIdentities(identities.filter(i => i.id !== identity.id));
      setOauthMsg({ type: "success", text: `Unlinked ${identity.provider} successfully.` });
    }
    setIsOAuthLoading(false);
  };

  // --- MFA Handlers ---
  const handleEnrollMfa = async () => {
    setIsMfaLoading(true);
    setMfaMsg({ type: "", text: "" });

    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
    
    if (error) {
      setMfaMsg({ type: "error", text: error.message });
    } else if (data) {
      setMfaQrCode(data.totp.qr_code);
      setMfaFactorId(data.id);
    }
    setIsMfaLoading(false);
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsMfaLoading(true);
    setMfaMsg({ type: "", text: "" });

    const challenge = await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
    if (challenge.error) {
      setMfaMsg({ type: "error", text: challenge.error.message });
      setIsMfaLoading(false);
      return;
    }

    const verify = await supabase.auth.mfa.verify({
      factorId: mfaFactorId,
      challengeId: challenge.data.id,
      code: mfaVerifyCode
    });

    if (verify.error) {
      setMfaMsg({ type: "error", text: verify.error.message });
    } else {
      setIsMfaEnabled(true);
      setMfaQrCode("");
      setMfaVerifyCode("");
      setMfaMsg({ type: "success", text: "MFA successfully enabled!" });
    }
    setIsMfaLoading(false);
  };

  const handleUnenrollMfa = async () => {
    setIsMfaLoading(true);
    setMfaMsg({ type: "", text: "" });

    const { data: factors } = await supabase.auth.mfa.listFactors();
    if (factors && factors.totp.length > 0) {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: factors.totp[0].id });
      if (error) {
        setMfaMsg({ type: "error", text: error.message });
      } else {
        setIsMfaEnabled(false);
        setMfaMsg({ type: "success", text: "MFA disabled successfully." });
      }
    }
    setIsMfaLoading(false);
  };

  // Helper for message banners
  const MsgBanner = ({ msg }: { msg: { type: string, text: string } }) => {
    if (!msg.text) return null;
    return msg.type === "error" ? (
      <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-3">
        <ShieldAlert size={18} className="mt-0.5 shrink-0" />
        <p>{msg.text}</p>
      </div>
    ) : (
      <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-start gap-3">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
        <p>{msg.text}</p>
      </div>
    );
  };

  return (
    <div className="flex-1 h-screen flex flex-col bg-[#131314] relative overflow-y-auto">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#8b5cf6]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl w-full mx-auto p-8 relative z-10">
        <header className="mb-10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8b5cf6]/20 to-[#b5179e]/20 flex items-center justify-center border border-white/5 shadow-lg">
            <Settings className="text-[#8b5cf6]" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">Account Settings</h1>
            <p className="text-neutral-400 mt-1">Manage your security, connections, and preferences</p>
          </div>
        </header>

        <div className="space-y-8">
          
          {/* SECTION 1: PROFILE & PASSWORDS */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#1a1c1e] border border-white/5 rounded-3xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Lock className="text-[#8b5cf6]" size={20} /> Basic Security
            </h2>
            <MsgBanner msg={profileMsg} />
            <form onSubmit={handleProfileUpdate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Display Name</label>
                  <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#8b5cf6] outline-none" placeholder={user?.name || "Full Name"} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Profile Picture URL</label>
                  <input type="url" value={newAvatar} onChange={(e) => setNewAvatar(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#8b5cf6] outline-none" placeholder="https://..." />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Change Email Address</label>
                  <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#8b5cf6] outline-none" placeholder={user?.email || "New Email"} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Change Password</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#8b5cf6] outline-none" placeholder="New Password" />
                </div>
              </div>
              <button type="submit" disabled={isProfileLoading} className="py-3 px-6 bg-gradient-to-r from-[#8b5cf6] to-[#b5179e] text-white font-bold rounded-xl flex items-center gap-2 hover:opacity-90 disabled:opacity-50">
                <Save size={18} /> {isProfileLoading ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          </motion.div>

          {/* SECTION 2: PHONE VERIFICATION */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-[#1a1c1e] border border-white/5 rounded-3xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Phone className="text-emerald-500" size={20} /> Phone Number
            </h2>
            <MsgBanner msg={phoneMsg} />
            <div className="space-y-6">
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-white mb-2">Mobile Number (with country code)</label>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#8b5cf6] outline-none" placeholder="+1234567890" disabled={showPhoneOtp} />
                </div>
                {!showPhoneOtp && (
                  <button onClick={handlePhoneUpdate} disabled={isPhoneLoading} className="py-3 px-6 bg-[#2a2d31] hover:bg-[#35383c] text-white font-bold rounded-xl border border-white/10 transition-colors">
                    {isPhoneLoading ? 'Sending...' : 'Update & Verify'}
                  </button>
                )}
              </div>
              
              {showPhoneOtp && (
                <form onSubmit={handlePhoneVerify} className="flex gap-4 items-end bg-emerald-500/5 p-6 rounded-2xl border border-emerald-500/20">
                  <div className="flex-1">
                    <label className="block text-sm font-bold text-emerald-400 mb-2">Enter the 6-digit OTP sent via SMS</label>
                    <input type="text" value={phoneOtp} onChange={(e) => setPhoneOtp(e.target.value)} className="w-full bg-black/50 border border-emerald-500/30 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none" placeholder="123456" maxLength={6} required />
                  </div>
                  <button type="submit" disabled={isPhoneLoading} className="py-3 px-6 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors">
                    Confirm OTP
                  </button>
                </form>
              )}
            </div>
          </motion.div>

          {/* SECTION 3: MULTI-FACTOR AUTHENTICATION */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-[#1a1c1e] border border-white/5 rounded-3xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <QrCode className="text-[#3b82f6]" size={20} /> Multi-Factor Authentication (MFA)
            </h2>
            <MsgBanner msg={mfaMsg} />
            
            {isMfaEnabled ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-emerald-400 text-lg">MFA is Active</h3>
                  <p className="text-neutral-400 text-sm mt-1">Your account is secured with a Time-based One-Time Password.</p>
                </div>
                <button onClick={handleUnenrollMfa} disabled={isMfaLoading} className="py-2 px-4 bg-red-500/20 text-red-400 font-bold rounded-lg border border-red-500/30 hover:bg-red-500/30 transition-colors">
                  Disable MFA
                </button>
              </div>
            ) : mfaQrCode ? (
              <form onSubmit={handleVerifyMfa} className="bg-[#2a2d31]/50 border border-white/10 p-6 rounded-2xl grid md:grid-cols-2 gap-8 items-center">
                <div className="text-center">
                  <p className="text-sm text-neutral-400 mb-4">1. Scan this QR code with Google Authenticator or Authy.</p>
                  <div className="bg-white p-4 rounded-xl inline-block" dangerouslySetInnerHTML={{ __html: mfaQrCode }} />
                </div>
                <div>
                  <p className="text-sm text-neutral-400 mb-4">2. Enter the 6-digit code generated by the app to verify.</p>
                  <input type="text" value={mfaVerifyCode} onChange={(e) => setMfaVerifyCode(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#3b82f6] outline-none text-center text-2xl tracking-[0.5em] font-mono mb-4" placeholder="000000" maxLength={6} required />
                  <div className="flex gap-3">
                    <button type="submit" disabled={isMfaLoading} className="flex-1 py-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-bold rounded-xl transition-colors">Verify & Activate</button>
                    <button type="button" onClick={() => setMfaQrCode("")} className="py-3 px-4 bg-[#1a1c1e] border border-white/10 text-white font-bold rounded-xl transition-colors">Cancel</button>
                  </div>
                </div>
              </form>
            ) : (
              <div>
                <p className="text-neutral-400 mb-6">Add an extra layer of security to your account by requiring a code from an authenticator app when you log in.</p>
                <button onClick={handleEnrollMfa} disabled={isMfaLoading} className="py-3 px-6 bg-[#2a2d31] hover:bg-[#35383c] border border-white/10 text-white font-bold rounded-xl flex items-center gap-2 transition-colors">
                  <ShieldAlert size={18} /> Setup Authenticator App
                </button>
              </div>
            )}
          </motion.div>

          {/* SECTION 4: LINKED ACCOUNTS */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-[#1a1c1e] border border-white/5 rounded-3xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <LinkIcon className="text-fuchsia-500" size={20} /> Linked Accounts (OAuth)
            </h2>
            <MsgBanner msg={oauthMsg} />
            <p className="text-neutral-400 mb-6 text-sm">Connect third-party accounts to sign in securely without a password.</p>
            
            <div className="space-y-4">
              {/* Google Provider Card */}
              <div className="flex items-center justify-between p-5 bg-black/30 border border-white/5 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center p-2">
                    <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-full h-full" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">Google</h3>
                    <p className="text-xs text-neutral-500">Sign in with your Google account</p>
                  </div>
                </div>
                {identities.find(i => i.provider === 'google') ? (
                  <button onClick={() => handleUnlinkIdentity(identities.find(i => i.provider === 'google'))} disabled={isOAuthLoading} className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm font-bold border border-red-500/20">
                    <Unlink size={14} /> Disconnect
                  </button>
                ) : (
                  <button onClick={() => handleLinkIdentity('google')} disabled={isOAuthLoading} className="flex items-center gap-2 px-4 py-2 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors text-sm font-bold border border-white/10">
                    <LogIn size={14} /> Connect
                  </button>
                )}
              </div>

              {/* GitHub Provider Card */}
              <div className="flex items-center justify-between p-5 bg-black/30 border border-white/5 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center p-1.5">
                    <img src="https://www.svgrepo.com/show/512317/github-142.svg" alt="GitHub" className="w-full h-full" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">GitHub</h3>
                    <p className="text-xs text-neutral-500">Sign in with your GitHub account</p>
                  </div>
                </div>
                {identities.find(i => i.provider === 'github') ? (
                  <button onClick={() => handleUnlinkIdentity(identities.find(i => i.provider === 'github'))} disabled={isOAuthLoading} className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors text-sm font-bold border border-red-500/20">
                    <Unlink size={14} /> Disconnect
                  </button>
                ) : (
                  <button onClick={() => handleLinkIdentity('github')} disabled={isOAuthLoading} className="flex items-center gap-2 px-4 py-2 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors text-sm font-bold border border-white/10">
                    <LogIn size={14} /> Connect
                  </button>
                )}
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
