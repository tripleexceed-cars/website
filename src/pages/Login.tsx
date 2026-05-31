import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ArrowRight, User, Lock, Key, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabaseService } from '../lib/supabaseService';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Mandatory First-Login Reset state
  const [requireReset, setRequireReset] = useState(false);
  const [pendingUser, setPendingUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isClientLogin = location.pathname.includes('/client/');
  const role = isClientLogin ? 'client' : 'admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isClientLogin) {
        await login(username, 'client');
        navigate('/dashboard');
      } else {
        const staffUser = await supabaseService.verifyStaffLogin(username, password);
        if (!staffUser) {
          alert('Invalid Security Credentials');
          return;
        }
        if (staffUser.isFirstLogin) {
          setPendingUser(staffUser);
          setRequireReset(true);
          return;
        }
        await login(staffUser);
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error("Login Error:", err);
      alert(`Authentication protocol failed: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('Security keys do not match.');
      return;
    }
    if (newPassword.length < 6) {
      alert('Security key must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const updated = await supabaseService.updateStaffPassword(pendingUser.id, newPassword);
      await login(updated);
      navigate('/dashboard');
    } catch (err) {
      alert('Failed to establish permanent security key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black flex">
      {/* Left Column: Hero Showcase */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-brand-black items-end pb-16 pl-16">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=80&w=2000" 
            alt="Luxury Automobile" 
            className="w-full h-full object-cover opacity-60 scale-105 hover:scale-100 transition-transform duration-[20s] ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-brand-black/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-black/80 via-transparent to-transparent" />
        </div>
        
        <div className="relative z-10 w-full max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="space-y-6"
          >
            <div className="w-16 h-[2px] bg-brand-gold" />
            <h1 className="text-5xl font-display font-medium text-brand-white leading-[1.1] tracking-tight">
              Triple Exceed <br/> <span className="text-brand-white/70">Automobile Ltd.</span>
            </h1>
            <p className="text-brand-white/50 text-sm font-sans tracking-wide max-w-md leading-relaxed">
              Global logistics and luxury automotive sourcing. Authorized personnel portal. All access vectors are strictly monitored.
            </p>
            <div className="flex items-center gap-3 text-brand-gold text-xs uppercase tracking-widest font-bold pt-4">
              <Shield size={14} />
              <span>High Security Enclave</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Column: Authentication Interface */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative">
        <div className="absolute inset-0 overflow-hidden lg:hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-gold/5 rounded-full blur-[120px]" />
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="mb-12 space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-6 h-[1px] bg-brand-gold" />
              <span className="text-brand-gold font-bold uppercase tracking-[0.4em] text-[10px]">
                {isClientLogin ? 'Client Portal' : 'Admin Nexus'}
              </span>
            </div>
            <h2 className="text-3xl font-display font-medium text-brand-white">
              {requireReset ? 'Mandatory Key Reset' : 'Authentication Gateway'}
            </h2>
            <p className="text-brand-white/40 text-xs font-sans tracking-wide">
              {isClientLogin ? 'Access your exclusive vehicle portfolio.' : 'Provide your security credentials to establish connection.'}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {requireReset && pendingUser ? (
              <motion.form 
                key="reset-form"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onSubmit={handlePasswordReset} 
                className="luxury-glass p-8 space-y-6 relative overflow-hidden group"
              >
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-brand-gold/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <div className="p-4 bg-brand-gold/5 border border-brand-gold/20 mb-6">
                  <p className="text-brand-gold text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
                    <Lock size={12} /> Security Protocol
                  </p>
                  <p className="text-brand-white/70 text-[11px] leading-relaxed">
                    Officer <span className="text-brand-gold font-bold">{pendingUser.name}</span>, your temporary access code must be replaced with a permanent cryptographic key before proceeding.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">New Permanent Key</label>
                    <div className="relative group/input">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-white/20 group-focus-within/input:text-brand-gold transition-colors" size={16} />
                      <input 
                        type={showNewPassword ? "text" : "password"} 
                        required
                        className="w-full bg-brand-white/5 border border-brand-white/5 py-3.5 pl-12 pr-12 text-xs tracking-widest focus:outline-none focus:border-brand-gold/50 focus:bg-brand-white/10 transition-all text-brand-white"
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-white/40 hover:text-brand-gold transition-colors p-1"
                      >
                        {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Confirm Permanent Key</label>
                    <div className="relative group/input">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-white/20 group-focus-within/input:text-brand-gold transition-colors" size={16} />
                      <input 
                        type={showConfirmPassword ? "text" : "password"} 
                        required
                        className="w-full bg-brand-white/5 border border-brand-white/5 py-3.5 pl-12 pr-12 text-xs tracking-widest focus:outline-none focus:border-brand-gold/50 focus:bg-brand-white/10 transition-all text-brand-white"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-white/40 hover:text-brand-gold transition-colors p-1"
                      >
                        {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full btn-premium-filled py-4 flex items-center justify-center gap-3 group/btn mt-2"
                >
                  {loading ? 'Establishing Key...' : (
                    <>
                      <span>Activate Permanent Key</span>
                      <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.form 
                key="login-form"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onSubmit={handleSubmit} 
                className="luxury-glass p-8 space-y-6 relative overflow-hidden group"
              >
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-brand-gold/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Username</label>
                    <div className="relative group/input">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-white/20 group-focus-within/input:text-brand-gold transition-colors" size={16} />
                      <input 
                        type="text" 
                        required
                        className="w-full bg-brand-white/5 border border-brand-white/5 py-3.5 pl-12 pr-4 text-xs tracking-widest focus:outline-none focus:border-brand-gold/50 focus:bg-brand-white/10 transition-all text-brand-white"
                        placeholder="identity_str"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] uppercase tracking-widest text-brand-gold font-bold">Access Key</label>
                      <a href="#" className="text-[9px] text-brand-white/30 hover:text-brand-gold transition-colors uppercase tracking-widest font-bold">Forgot Key?</a>
                    </div>
                    <div className="relative group/input">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-white/20 group-focus-within/input:text-brand-gold transition-colors" size={16} />
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required
                        className="w-full bg-brand-white/5 border border-brand-white/5 py-3.5 pl-12 pr-12 text-xs tracking-widest focus:outline-none focus:border-brand-gold/50 focus:bg-brand-white/10 transition-all text-brand-white"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-white/40 hover:text-brand-gold transition-colors p-1"
                      >
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full btn-premium-filled py-4 flex items-center justify-center gap-3 group/btn mt-2"
                >
                  {loading ? 'Authenticating...' : (
                    <>
                      <span>Establish Connection</span>
                      <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="text-left mt-8 text-[10px] uppercase tracking-widest text-brand-silver/30">
            &copy; {new Date().getFullYear()} Triple Exceed Automobile Ltd.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
