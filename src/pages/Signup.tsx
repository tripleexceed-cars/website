import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabaseService } from '../lib/supabaseService';
import { SITE_NAME } from '../constants';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Your password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const user = await supabaseService.registerClient({ name, email, phone, password });
      await login(user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'We could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-black px-4 py-12">
      <Link to="/" className="flex items-center gap-2.5">
        <img src="/images/logo-racing.png" alt={SITE_NAME} className="h-8 w-auto object-contain brightness-0" />
        <span className="font-display text-xl font-bold leading-none tracking-tight text-brand-white">
          Triple <span className="text-brand-gold">Exceed</span>
        </span>
      </Link>

      <div className="mt-8 w-full max-w-md rounded-2xl border border-line bg-brand-matte p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-brand-white">Create your account</h1>
        <p className="mt-1 text-sm text-brand-silver">
          Save your favourite cars and follow your reservations and deliveries in one place.
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-brand-white">Full name</label>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Kwame Mensah"
              className="input-soft"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brand-white">Email address</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-soft"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brand-white">
              Phone number <span className="font-normal text-brand-silver">(optional)</span>
            </label>
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+233 24 000 0000"
              className="input-soft"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brand-white">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="input-soft pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-brand-silver transition-colors hover:text-brand-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-brand-white">Confirm password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="input-soft"
            />
          </div>

          <label className="flex items-start gap-2.5 text-sm text-brand-silver">
            <input
              type="checkbox"
              required
              checked={acceptedTerms}
              onChange={e => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-line-strong text-brand-gold focus:ring-brand-gold"
            />
            <span>
              I agree to the{' '}
              <Link to="/terms" className="font-medium text-brand-gold hover:underline">Terms</Link>{' '}
              and{' '}
              <Link to="/privacy" className="font-medium text-brand-gold hover:underline">Privacy Policy</Link>.
            </span>
          </label>

          <button type="submit" disabled={loading} className="btn-premium-filled w-full">
            {loading ? 'Creating account…' : 'Create account'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-brand-silver">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-gold hover:underline">Log in</Link>
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-brand-silver">
        © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
      </p>
    </div>
  );
}
