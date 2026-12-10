import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { supabaseService } from '../lib/supabaseService';
import { SITE_NAME } from '../constants';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await supabaseService.requestClientPasswordReset(email);
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'We could not send your request. Please try again.');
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
        {submitted ? (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <MailCheck size={24} />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-brand-white">Request received</h1>
            <p className="mt-2 text-sm leading-relaxed text-brand-silver">
              If an account exists for <span className="font-medium text-brand-white">{email}</span>, our team
              will contact you shortly with a temporary password.
            </p>
            <Link to="/login" className="btn-premium-filled mt-6 inline-flex">
              Back to login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-brand-white">Reset your password</h1>
            <p className="mt-1 text-sm text-brand-silver">
              Enter the email you signed up with and our team will send you a temporary password.
            </p>

            {error && (
              <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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

              <button type="submit" disabled={loading} className="btn-premium-filled w-full">
                {loading ? 'Sending request…' : 'Request password reset'}
              </button>
            </form>

            <Link
              to="/login"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-silver transition-colors hover:text-brand-white"
            >
              <ArrowLeft size={15} /> Back to login
            </Link>
          </>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-brand-silver">
        © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
      </p>
    </div>
  );
}
