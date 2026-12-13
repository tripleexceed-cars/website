import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ArrowRight, User, Lock, Key, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabaseService } from '../lib/supabaseService';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  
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

  const isClientLogin = !location.pathname.startsWith('/admin');
  const role = isClientLogin ? 'client' : 'admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isClientLogin) {
        setError('');
        const clientUser = await supabaseService.verifyClientLogin(username, password);
        if (!clientUser) {
          setError('Incorrect email or password. Please try again.');
          return;
        }
        await login(clientUser);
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
      if (isClientLogin) {
        setError(err?.message || 'We could not sign you in. Please try again.');
      } else {
        alert(`Authentication protocol failed: ${err.message || 'Unknown error'}`);
      }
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

  if (isClientLogin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-brand-bg px-4 py-12">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/images/logo-racing.png" alt="Triple Exceed" className="h-8 w-auto object-contain brightness-0" />
          <span className="font-display text-xl font-bold leading-none tracking-tight text-brand-ink">
            Triple <span className="text-brand-primary">Exceed</span>
          </span>
        </Link>

        <div className="mt-8 w-full max-w-md rounded-2xl border border-line bg-brand-surface p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-brand-ink">Welcome back</h1>
          <p className="mt-1 text-sm text-brand-subtle">
            Log in to see your reservations, deliveries and saved cars.
          </p>

          {error && (
            <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <p>{error}</p>
              <p className="mt-2 text-xs text-rose-700">
                New to Triple Exceed?{' '}
                <Link to="/signup" className="font-semibold underline underline-offset-2">
                  Create an account
                </Link>{' '}
                to get started.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-brand-ink">Email address</label>
              <input
                type="email"
                required
                autoComplete="email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="you@example.com"
                className="input-soft"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-sm font-medium text-brand-ink">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-brand-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="input-soft pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-brand-subtle transition-colors hover:text-brand-ink"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-premium-filled w-full">
              {loading ? 'Signing in…' : 'Log in'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-brand-subtle">
            New to Triple Exceed?{' '}
            <Link to="/signup" className="font-semibold text-brand-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-brand-subtle">
          © {new Date().getFullYear()} Triple Exceed. All rights reserved.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg flex">
      {/* Left Column: Hero Showcase */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-brand-bg items-end pb-16 pl-16">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=80&w=2000" 
            alt="Luxury Automobile" 
            className="w-full h-full object-cover scale-105 hover:scale-100 transition-transform duration-[20s] ease-out"
          />
        </div>
        
        <div className="relative z-10 w-full max-w-xl rounded-2xl bg-brand-surface border border-line p-8 md:p-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="space-y-6"
          >
            <div className="w-16 h-[2px] bg-brand-primary" />
            <h1 className="text-5xl font-display font-medium text-brand-ink leading-[1.1] tracking-tight">
              Triple Exceed <br/> <span className="text-brand-subtle">Automobile Ltd.</span>
            </h1>
            <p className="text-brand-subtle text-sm font-sans tracking-wide max-w-md leading-relaxed">
              Global logistics and luxury automotive sourcing. Authorized personnel portal. All access vectors are strictly monitored.
            </p>
            <div className="flex items-center gap-3 text-brand-primary text-xs uppercase tracking-wider font-bold pt-4">
              <Shield size={14} />
              <span>High Security Enclave</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Column: Authentication Interface */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative">
        <div className="absolute inset-0 overflow-hidden lg:hidden pointer-events-none">
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md relative z-10"
        >
          <div className="mb-12 space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-6 h-[1px] bg-brand-primary" />
              <span className="text-brand-primary font-bold uppercase tracking-[0.12em] text-[10px]">
                {isClientLogin ? 'Client Portal' : 'Admin Nexus'}
              </span>
            </div>
            <h2 className="text-3xl font-display font-medium text-brand-ink">
              {requireReset ? 'Mandatory Key Reset' : 'Authentication Gateway'}
            </h2>
            <p className="text-brand-subtle text-xs font-sans tracking-wide">
              {isClientLogin ? 'Access your exclusive vehicle portfolio.' : 'Provide your security credentials to establish a protected connection.'}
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
                
                <div className="p-4 bg-primary-tint border border-brand-primary mb-6">
                  <p className="text-brand-primary text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
                    <Lock size={12} /> Security Protocol
                  </p>
                  <p className="text-brand-subtle text-[11px] leading-relaxed">
                    Officer <span className="text-brand-primary font-bold">{pendingUser.name}</span>, your temporary access code must be replaced with a permanent cryptographic key before proceeding.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-wider text-brand-primary font-bold">New Permanent Key</label>
                    <div className="relative group/input">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-subtle group-focus-within/input:text-brand-primary transition-colors" size={16} />
                      <input 
                        type={showNewPassword ? "text" : "password"} 
                        required
                        className="w-full bg-surface-dark border border-line py-3.5 pl-12 pr-12 text-xs tracking-wider focus:outline-none focus:border-brand-primary focus:bg-surface-dark transition-all text-brand-ink"
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-primary transition-colors p-1"
                      >
                        {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-wider text-brand-primary font-bold">Confirm Permanent Key</label>
                    <div className="relative group/input">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-subtle group-focus-within/input:text-brand-primary transition-colors" size={16} />
                      <input 
                        type={showConfirmPassword ? "text" : "password"} 
                        required
                        className="w-full bg-surface-dark border border-line py-3.5 pl-12 pr-12 text-xs tracking-wider focus:outline-none focus:border-brand-primary focus:bg-surface-dark transition-all text-brand-ink"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-primary transition-colors p-1"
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
                
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-wider text-brand-primary font-bold">Username</label>
                    <div className="relative group/input">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-subtle group-focus-within/input:text-brand-primary transition-colors" size={16} />
                      <input 
                        type="text" 
                        required
                        className="w-full bg-surface-dark border border-line py-3.5 pl-12 pr-4 text-xs tracking-wider focus:outline-none focus:border-brand-primary focus:bg-surface-dark transition-all text-brand-ink"
                        placeholder="identity_str"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] uppercase tracking-wider text-brand-primary font-bold">Access Key</label>
                      <a href="#" className="text-[9px] text-brand-subtle hover:text-brand-primary transition-colors uppercase tracking-wider font-bold">Forgot Key?</a>
                    </div>
                    <div className="relative group/input">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-subtle group-focus-within/input:text-brand-primary transition-colors" size={16} />
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required
                        className="w-full bg-surface-dark border border-line py-3.5 pl-12 pr-12 text-xs tracking-wider focus:outline-none focus:border-brand-primary focus:bg-surface-dark transition-all text-brand-ink"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-primary transition-colors p-1"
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

          <p className="text-left mt-8 text-[10px] uppercase tracking-wider text-brand-subtle">
            &copy; {new Date().getFullYear()} Triple Exceed Automobile Ltd.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
